# Story voice (MeloTTS)

> The app now uses the Serena voice of Qwen3-TTS, made in [`tts-comparison/`](../tts-comparison).
> MeloTTS stays as a light alternative that needs no graphics card. `generate.py` is still
> needed: the scripts there import it.
>
> **Careful:** the command below saves to the same `story-audio/` and replaces a recording made
> with Serena.

Reads a reading story aloud in Chinese with [MeloTTS](https://github.com/myshell-ai/MeloTTS)
and saves it to [`story-audio/`](../story-audio). A story with a file there gets the
**Play Pro** button in the app. Everything runs on this computer; the internet is needed only
for the first run.

## You need

- [uv](https://docs.astral.sh/uv/) — installs Python 3.10 and the packages by itself
- `ffmpeg` with libopus, in `PATH`
- Node.js, as for the app (it reads the text from the story's data file)
- about 3 GB of disk space

## Make a recording

```sh
cd melotts
uv run generate.py what-time-shall-we-meet
```

The name is the story's `id`: its file name in `src/entities/story/data/` and the end of its
address in the app. Several stories can be given at once, separated by spaces.

The first run downloads the packages (`.venv/`, 1.8 GB) and the voice (`.models/`, 0.9 GB);
both folders are ignored by git. After that, a story takes about 20 seconds on the processor.

The result is `story-audio/<id>.ogg`: Opus, mono, 48 kb/s, speed 1. Then run
`uv run timings.py <id>` in `../tts-comparison`, so the app can mark the sentence being read. An existing file is
replaced. The app finds it on its own: reload the page, and the story has **Play Pro**.
Listen to the recording before you commit it.

## Change the reading

- **A word is read wrong:** give the line a `spoken` text in the story's data file, for
  example with another character of the same sound. The browser's voice reads `spoken` too.
- **A sentence sounds odd or unclear:** try another reading with `--seed`, for example
  `uv run generate.py what-time-shall-we-meet --seed 3`. The same seed gives the same
  reading; the default is `SEED` in `generate.py`.
- **Pauses, loudness, tone, bitrate:** the constants at the top of `generate.py`. Every
  sentence gets the same loudness there. Keep `SPEED` at 1: the app's player changes the
  speed while playing.
- **A livelier but less even voice:** raise `SDP_RATIO` (up to 0.5) and `NOISE_SCALE` (up to
  0.6). Words get blurred more often, so listen to the whole recording.

MeloTTS has one Chinese voice (female). It treats 儿 as a short syllable of its own, so 哪儿 can
sound closer to _nǎ ér_ than to _nǎr_.

## Remove it

Delete `melotts/.venv` and `melotts/.models` to free the space. The recordings stay.
