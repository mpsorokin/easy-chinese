"""Compares the takes in .takes/: how clear and how lively every one is.

Usage (see README.md): uv run measure.py
Clear: wrong syllables heard by Whisper (through ffmpeg), in silence and in noise.
Lively: how much pitch and loudness move. Mandarin tones move the pitch too, but the text is
the same for everyone, so the differences come from the voices.
"""

import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import librosa
import numpy as np
import pyworld
import soundfile
from pypinyin import lazy_pinyin

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "melotts"))
import generate

TAKES = HERE / ".takes"
WORK = TAKES / "heard"
WHISPER = "ggml-large-v3-turbo-q5_0.bin"  # in .models/
RATE = 16000
STORY = "what-time-shall-we-meet"
DIGITS = str.maketrans("245", "两四五")
# What Whisper makes up when it hears a pause.
INVENTED = "谢谢大家|谢谢观看|謝謝大家|字幕.*|请不吝.*"


def syllables(text: str) -> list[str]:
    text = re.sub(INVENTED, "", text).translate(DIGITS)
    return lazy_pinyin(re.sub(r"[^\u4e00-\u9fff]", "", text))


def distance(a: list[str], b: list[str]) -> int:
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1]


def hear(name: str) -> str:
    out = WORK / f"{name}.txt"
    subprocess.run(
        # fmt: off
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", f"{name}.wav", "-af",
            f"whisper=model=../../.models/{WHISPER}:language=zh:queue=30"
            f":destination={name}.txt:format=text",
            "-f", "null", "-",
        ],
        # fmt: on
        cwd=WORK,
        check=True,
        capture_output=True,
    )
    return out.read_text(encoding="utf8").replace("\n", " ")


def middle_pause(y: np.ndarray) -> int:
    """The middle of the pause nearest to the middle. Whisper hears 30 seconds at a time and
    garbles what lies on the border, so every half is heard on its own."""
    frame = RATE // 100
    level = np.sqrt((y[: len(y) // frame * frame].reshape(-1, frame) ** 2).mean(axis=1))
    speech = np.flatnonzero(level > level.max() * 0.02)
    gaps = np.flatnonzero(np.diff(speech) > 60)
    middles = (speech[gaps] + speech[gaps + 1]) // 2
    return int(middles[np.abs(middles - len(level) / 2).argmin()]) * frame


def liveliness(y: np.ndarray) -> dict[str, float]:
    x = y.astype(np.float64)
    pitch, times = pyworld.harvest(x, RATE, f0_floor=90, f0_ceil=600, frame_period=10)
    pitch = pyworld.stonemask(x, pitch, times, RATE)
    frame = RATE // 100
    level = np.sqrt((x[: len(x) // frame * frame].reshape(-1, frame) ** 2).mean(axis=1))
    n = min(len(level), len(pitch))
    level, pitch = 20 * np.log10(level[:n] + 1e-9), pitch[:n]
    speech = level > np.percentile(level, 95) - 35
    voiced = speech & (pitch > 0)
    tone = np.full(n, np.nan)
    tone[voiced] = 12 * np.log2(pitch[voiced] / np.median(pitch[voiced]))
    # Sentences are separated by a second of silence.
    spoken = np.flatnonzero(speech)
    sentences = np.split(spoken, np.flatnonzero(np.diff(spoken) > 60) + 1)
    means = [np.nanmean(tone[s]) for s in sentences if voiced[s].sum() > 20]
    return {
        "pitch": float(np.median(pitch[voiced])),
        "range": float(np.nanpercentile(tone, 95) - np.nanpercentile(tone, 5)),
        "movement": float(np.nanstd(tone)),
        "between": float(np.std(means)),
        "loudness": float(level[voiced].std()),
        "sentences": len(sentences),
        "speaking": float(speech.sum() / 100),
    }


def main() -> None:
    WORK.mkdir(exist_ok=True)
    expected = syllables("".join(generate.story_lines(STORY)))
    names = sorted(p.stem for p in TAKES.glob("*-[0-9].wav"))
    rng = np.random.default_rng(0)
    noise = None
    results = {}
    for name in names:
        y, rate = soundfile.read(TAKES / f"{name}.wav", dtype="float32")
        y = librosa.resample(y, orig_sr=rate, target_sr=RATE)
        if noise is None:  # noise with the spectrum of speech, the same for everyone
            shape = np.abs(np.fft.rfft(np.resize(y, RATE * 90)))
            shape = np.convolve(shape, np.ones(2001) / 2001, "same")
            phase = np.exp(2j * np.pi * rng.random(len(shape)))
            noise = np.fft.irfft(shape * phase).astype(np.float32)
            noise /= noise.std()
        results[name] = liveliness(y)
        loud = np.abs(y) > 0.02
        noisy = y / np.sqrt((y[loud] ** 2).mean()) + noise[: len(y)]  # 0 dB
        noisy *= 0.9 / np.abs(noisy).max()
        cut = middle_pause(y)
        for kind, sound in ("clean", y), ("noisy", noisy):
            soundfile.write(WORK / f"{name}.{kind}1.wav", sound[:cut], RATE)
            soundfile.write(WORK / f"{name}.{kind}2.wav", sound[cut:], RATE)
    files = [f"{n}.{kind}{half}" for n in names for kind in ("clean", "noisy") for half in "12"]
    with ThreadPoolExecutor(2) as pool:
        heard = dict(zip(files, pool.map(hear, files)))
    print(f"{'take':20} wrong noisy pitch range move between loud syl/s   of {len(expected)}")
    for name, r in results.items():
        text = heard[f"{name}.clean1"] + heard[f"{name}.clean2"]
        noisy = heard[f"{name}.noisy1"] + heard[f"{name}.noisy2"]
        r["wrong"] = distance(expected, syllables(text))
        r["noisy"] = distance(expected, syllables(noisy))
        r["rate"] = len(expected) / r["speaking"]
        print(
            f"{name:20} {r['wrong']:5} {r['noisy']:5} {r['pitch']:5.0f} {r['range']:5.1f}"
            f" {r['movement']:4.2f} {r['between']:7.2f} {r['loudness']:4.1f} {r['rate']:5.2f}"
            f"   {text if r['wrong'] else ''}"
        )
    (TAKES / "results.json").write_text(json.dumps(results, indent=1), encoding="utf8")


if __name__ == "__main__":
    main()
