"""Reads one story in the voice of one TTS model, several takes each.

Usage (see README.md): uv run voices.py <voice> [--takes 3]
The takes are saved to .takes/<voice>-<take>.wav; measure.py compares them.
"""

import argparse
import os
import re
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
os.environ.setdefault("HF_HOME", str(HERE / ".models"))
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
sys.path.insert(0, str(HERE.parent / "melotts"))

import numpy as np

import generate  # story_lines(), even() and the pause, shared with melotts/

BITRATE = "64k"
FILTERS = "highpass=f=60,alimiter=limit=0.84:level=false"  # no change of tone
STORY = "what-time-shall-we-meet"
STYLE = "用自然、生动、亲切的语气讲故事，对话要有感情。"
COSYVOICE = HERE / ".cosyvoice"
# The female demo clip of the CosyVoice repository, for the models that copy a voice.
PROMPT_WAV = str(COSYVOICE / "asset" / "zero_shot_prompt.wav")
PROMPT_TEXT = "希望你以后能够做的比我还好呦。"


def read_story(story: str, say, rate: int, seed: int):
    """The whole story as float samples: every sentence equally loud, with even pauses."""
    pause = np.zeros(int(rate * generate.SENTENCE_PAUSE), dtype=np.float32)
    parts = []
    for line in generate.story_lines(story):
        seed_all(seed)
        text = re.sub(r"[“”‘’]", "", line)
        audio = np.asarray(say(text), dtype=np.float32).reshape(-1)
        parts += [generate.even(audio, rate), pause]
    return np.concatenate(parts[:-1])


def seed_all(seed: int) -> None:
    import random

    import torch

    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


# Each of these loads a model and returns (say(text) -> float samples, sample rate).


def qwen(speaker: str):
    import torch
    from qwen_tts import Qwen3TTSModel

    model = Qwen3TTSModel.from_pretrained(
        "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
        device_map="cuda:0",
        dtype=torch.bfloat16,
        attn_implementation="sdpa",
    )

    def say(text):
        wavs, _ = model.generate_custom_voice(
            text=text, language="Chinese", speaker=speaker, instruct=STYLE
        )
        return wavs[0]

    return say, 24000


def cosyvoice(happy: bool, rl: bool):
    """Needs transformers 4.51.3, see README.md: with a newer one it never stops talking."""
    import transformers

    assert transformers.__version__ == "4.51.3", "add --with transformers==4.51.3"
    from huggingface_hub import snapshot_download

    cache = Path(
        snapshot_download(
            "FunAudioLLM/Fun-CosyVoice3-0.5B-2512",
            allow_patterns=[
                "CosyVoice-BlankEN/*",
                "cosyvoice3.yaml",
                "campplus.onnx",
                "speech_tokenizer_v3.onnx",
                "flow.pt",
                "hift.pt",
                "llm.rl.pt" if rl else "llm.pt",
            ],
        )
    )
    sys.path[:0] = [str(COSYVOICE), str(COSYVOICE / "third_party" / "Matcha-TTS")]
    from cosyvoice.cli import cosyvoice as cli
    from cosyvoice.cli.model import CosyVoice3Model

    if rl:  # the same model after reinforcement learning, in a file of its own
        load = CosyVoice3Model.load
        CosyVoice3Model.load = lambda self, llm, *rest: load(
            self, llm.replace("llm.pt", "llm.rl.pt"), *rest
        )
    model = cli.CosyVoice3(str(cache))
    system = "You are a helpful assistant."

    def say(text):
        if happy:
            chunks = model.inference_instruct2(
                text, f"{system} 请非常开心地说一句话。<|endofprompt|>", PROMPT_WAV
            )
        else:
            chunks = model.inference_zero_shot(
                text, f"{system}<|endofprompt|>{PROMPT_TEXT}", PROMPT_WAV
            )
        return np.concatenate([c["tts_speech"].numpy()[0] for c in chunks])

    return say, model.sample_rate


def voxcpm():
    import soundfile
    from voxcpm import VoxCPM

    model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)
    rate = model.tts_model.sample_rate
    # The style goes in ASCII brackets: text in （） is read aloud.
    # A voice made from a description, then kept for every sentence.
    reference = HERE / ".takes" / "voxcpm-reference.wav"
    if not reference.is_file():
        seed_all(1)
        voice = model.generate(
            text="(年轻女性，声音温柔清晰，讲故事，生动自然)"
            "大家好！今天我来给你们讲一个小故事，你们准备好了吗？"
        )
        soundfile.write(reference, voice, rate)

    def say(text):
        return model.generate(
            text=f"(讲故事，生动自然){text}", reference_wav_path=str(reference)
        )

    return say, rate


def kokoro():
    from kokoro import KModel, KPipeline

    repo = "hexgrad/Kokoro-82M-v1.1-zh"
    model = KModel(repo_id=repo).to("cuda").eval()
    pipeline = KPipeline(lang_code="z", repo_id=repo, model=model)

    def say(text):
        parts = [r.audio.cpu().numpy() for r in pipeline(text, voice="zf_001", speed=1)]
        return np.concatenate(parts)

    return say, 24000


def indextts():
    """Runs in IndexTTS's own environment, see README.md."""
    repo = HERE / ".indextts"
    os.chdir(repo)
    sys.path.insert(0, str(repo))
    from indextts.infer_v2_5 import IndexTTS2

    model = IndexTTS2(
        cfg_path="checkpoints/config.yaml", model_dir="checkpoints", use_bf16=True
    )

    def say(text):
        rate, wav = model.infer(
            spk_audio_prompt=PROMPT_WAV, text=text, output_path=None, lang="ZH"
        )
        assert rate == 22050
        return wav.astype(np.float32).reshape(-1) / 32768

    return say, 22050


VOICES = {
    "qwen3-serena": lambda: qwen("Serena"),
    "qwen3-vivian": lambda: qwen("Vivian"),
    "cosyvoice3": lambda: cosyvoice(happy=False, rl=False),
    "cosyvoice3-rl": lambda: cosyvoice(happy=False, rl=True),
    "cosyvoice3-happy": lambda: cosyvoice(happy=True, rl=False),
    "voxcpm2": voxcpm,
    "kokoro": kokoro,
    "indextts2.5": indextts,
}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("voice", choices=VOICES)
    parser.add_argument("--takes", type=int, default=3)
    args = parser.parse_args()

    import soundfile

    (HERE / ".takes").mkdir(exist_ok=True)
    say, rate = VOICES[args.voice]()
    for take in range(1, args.takes + 1):
        started = time.time()
        story = read_story(STORY, say, rate, seed=take)
        target = HERE / ".takes" / f"{args.voice}-{take}.wav"
        soundfile.write(target, story, rate, subtype="FLOAT")
        print(
            f"{target.name}: {len(story) / rate:.1f} s of sound"
            f" in {time.time() - started:.0f} s"
        )


if __name__ == "__main__":
    main()
