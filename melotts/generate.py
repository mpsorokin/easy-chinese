"""Reads Easy Chinese stories aloud with MeloTTS and saves them to story-audio/<id>.ogg.

Usage (see README.md): uv run generate.py <story-id> [<story-id> ...]
"""

import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
STORIES = ROOT / "src" / "entities" / "story" / "data"
OUTPUT = ROOT / "story-audio"

# MeloTTS opens its Chinese tables without an encoding, so Windows needs UTF-8 mode, which
# can only be chosen when Python starts.
if not sys.flags.utf8_mode:
    import subprocess

    sys.exit(subprocess.call([sys.executable, "-X", "utf8", *sys.argv]))

# The models (~1 GB) stay in this folder. Set before Hugging Face is imported.
os.environ.setdefault("HF_HOME", str(HERE / ".models"))
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import argparse
import json
import re
import subprocess

SPEED = 1.0  # the app's player changes the speed itself
BITRATE = "48k"
SENTENCE_PAUSE = 1.0  # seconds between the sentences
SEED = 8  # the same sentence and seed give the same reading

# Chosen by comparing readings with speech recognition, clean and in noise. MeloTTS's own
# values (0.2 and 0.6) vary more from seed to seed and sometimes blur a word (没有 → 们有).
SDP_RATIO = 0.0  # random variation of the rhythm
NOISE_SCALE = 0.3  # random variation of the voice

# The voice is a little dull: cut the rumble, lift the consonants, then catch the peaks.
SENTENCE_LEVEL = -15.0  # dBFS of every sentence; the voice itself varies by up to 9 dB
FILTERS = "highpass=f=70,treble=g=4:f=3000:w=0.7,alimiter=limit=0.84:level=false"


def story_lines(story_id: str) -> list[str]:
    """The sentences of a story, from its data file (Node runs the TypeScript directly)."""
    source = STORIES / f"{story_id}.ts"
    if not re.fullmatch(r"[a-z0-9-]+", story_id) or not source.is_file():
        sys.exit(f'No story "{story_id}" in {STORIES}')
    script = (
        f"const [story] = Object.values(await import({json.dumps(source.as_uri())}));"
        "console.log(JSON.stringify(story.lines.map("
        "(line) => line.spoken ?? line.segmented.replaceAll('|', ''))));"
    )
    result = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        check=True,
        stdout=subprocess.PIPE,
        encoding="utf-8",
    )
    return json.loads(result.stdout)


def even(audio, sample_rate: int):
    """Cuts the silence around a sentence and brings its speech to SENTENCE_LEVEL."""
    import numpy as np

    frame = sample_rate // 100
    frames = audio[: len(audio) // frame * frame].reshape(-1, frame)
    level = np.sqrt((frames**2).mean(axis=1))
    speech = np.flatnonzero(level > level.max() * 0.03)
    # Keep 80 ms around the speech: soft consonants and the fading end are below the limit.
    start = max(speech[0] - 8, 0) * frame
    end = (speech[-1] + 9) * frame
    loudness = np.sqrt((level[speech] ** 2).mean())
    audio = audio[start:end] * (10 ** (SENTENCE_LEVEL / 20) / loudness)
    fade = np.linspace(0, 1, frame, dtype=np.float32)
    audio[:frame] *= fade
    audio[-frame:] *= fade[::-1]
    return audio


def save_ogg(audio, sample_rate: int, target: Path) -> None:
    """Encodes mono float samples as Opus in an Ogg file."""
    subprocess.run(
        # fmt: off
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "f32le", "-ar", str(sample_rate), "-ac", "1", "-i", "pipe:0",
            "-af", FILTERS, "-ar", "48000",
            "-c:a", "libopus", "-b:a", BITRATE, str(target),
        ],
        # fmt: on
        input=audio.astype("<f4").tobytes(),
        check=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stories", nargs="+", metavar="story-id")
    parser.add_argument("--device", default="cpu", help="cpu (default) or cuda")
    parser.add_argument("--seed", type=int, default=SEED, help="another reading")
    args = parser.parse_args()
    stories = {story_id: story_lines(story_id) for story_id in args.stories}

    import numpy as np
    import torch
    from melo.api import TTS

    tts = TTS(language="ZH", device=args.device)
    # MeloTTS splits long texts at commas and turns every "?" into a full stop on the way.
    # The sentences here are short: read each one whole, with its own intonation.
    tts.split_sentences_into_pieces = lambda text, *_: [text]
    speaker = tts.hps.data.spk2id["ZH"]
    sample_rate = tts.hps.data.sampling_rate
    pause = np.zeros(int(sample_rate * SENTENCE_PAUSE), dtype=np.float32)

    OUTPUT.mkdir(exist_ok=True)
    for story_id, lines in stories.items():
        parts = []
        for line in lines:
            print(line)
            # Quotation marks are not spoken, but the model pauses at them.
            text = re.sub(r"[“”‘’]", "", line)
            torch.manual_seed(args.seed)
            audio = tts.tts_to_file(
                text,
                speaker,
                speed=SPEED,
                sdp_ratio=SDP_RATIO,
                noise_scale=NOISE_SCALE,
                quiet=True,
            )
            parts += [even(audio, sample_rate), pause]
        audio = np.concatenate(parts[:-1])
        target = OUTPUT / f"{story_id}.ogg"
        save_ogg(audio, sample_rate, target)
        print(f"Saved {target} ({len(audio) / sample_rate:.1f} s)\n")


if __name__ == "__main__":
    main()
