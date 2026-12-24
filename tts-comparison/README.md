# Story voices compared

The reading story _What Time Shall We Meet?_ in the voices of the open TTS models that run on
this computer (12 GB graphics card). **To listen:** `npm run dev`, then open
`/tts-comparison/index.html`.

The voice chosen for the app is **Qwen3-TTS, Serena**.

## Make a recording for the app

```sh
cd tts-comparison
uv run record.py what-time-shall-we-meet
```

The name is the story's `id`: its file name in `src/entities/story/data/`. Several can be given
at once. A story takes one or two minutes on the graphics card; the first run also downloads
the packages (8 GB) and the voice (5 GB). The result is `../story-audio/<id>.ogg` (Opus, 64 kb/s,
speed 1) and `<id>.json`, the seconds at which its sentences start: the app marks the one being
read. Reload the app: the story has **Play Pro** and a red microphone on its card.

`uv run timings.py [<id> ...]` finds the starts again without recording, from the pauses of an
existing file.

Listen to the whole recording. If a sentence sounds wrong, make another reading with `--seed 2`,
`--seed 3` and so on. The scripts take the text and the loudness from
[`melotts/generate.py`](../melotts/generate.py).

## Make the samples again

You need [uv](https://docs.astral.sh/uv/), `ffmpeg` with libopus and whisper, Node.js, an NVIDIA
card with 12 GB, and about 45 GB of disk space.

```sh
cd tts-comparison
git clone --recursive https://github.com/FunAudioLLM/CosyVoice.git .cosyvoice
git clone https://github.com/index-tts/index-tts.git .indextts
(cd .indextts && uv sync && uv run hf download IndexTeam/IndexTTS-2.5 --local-dir checkpoints)

uv run voices.py kokoro
uv run voices.py qwen3-serena
uv run voices.py qwen3-vivian
uv run voices.py voxcpm2
uv run --with transformers==4.51.3 voices.py cosyvoice3        # also -rl and -happy
.indextts/.venv/Scripts/python.exe -X utf8 voices.py indextts2.5

uv run measure.py   # needs .models/ggml-large-v3-turbo-q5_0.bin from ggerganov/whisper.cpp
uv run page.py
```

Run one voice at a time: two do not fit into the card's memory. Tried with CosyVoice at commit
`06becc8` and IndexTTS at `d9e41aa`.

- `voices.py` reads the story three times with each voice (`.takes/`).
- `measure.py` counts misheard syllables and measures how far the melody moves.
- `page.py` picks the clearest take of each voice, saves it to `samples/` (Opus, 64 kb/s) and
  builds `index.html`.

## Good to know

- CosyVoice and IndexTTS copy a voice from a short clip. Here it is the demo clip of the
  CosyVoice project, whose speaker is unknown. Before publishing a recording, use a clip whose
  speaker agreed, or a voice made by VoxCPM2 or Qwen3-TTS.
- CosyVoice needs `transformers` 4.51.3. With the version of Qwen3-TTS it never stops talking.
- VoxCPM2 takes its style in ASCII brackets; text in （） is read aloud.

## Free the space

Delete the folders `.venv`, `.models`, `.cosyvoice`, `.indextts` and `.takes`. The samples and
the page stay.
