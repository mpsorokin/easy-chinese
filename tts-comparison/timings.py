"""Finds when every sentence of a recording starts, so the app can follow Play Pro.

Usage (see README.md): uv run timings.py [<story-id> ...]   (all recordings by default)
Saves story-audio/<id>.json: the seconds at which the sentences start. record.py does it too.
"""

import argparse
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "melotts"))
import generate

RATE = 48000
FRAME = RATE // 100  # 10 ms
SILENCE = 0.001  # the pauses between the sentences are digital silence, but for the codec
MARGIN = 0.1  # seconds a pause between sentences is longer than any inside one, at least


def sentence_starts(recording: Path, count: int) -> list[float]:
    """The recording has `count` sentences, so its `count - 1` longest pauses divide them."""
    decoded = subprocess.run(
        # fmt: off
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(recording),
            "-f", "f32le", "-ar", str(RATE), "-ac", "1", "pipe:1",
        ],
        # fmt: on
        check=True,
        stdout=subprocess.PIPE,
    )
    audio = np.frombuffer(decoded.stdout, "<f4")
    frames = np.abs(audio[: len(audio) // FRAME * FRAME].reshape(-1, FRAME)).max(axis=1)
    edges = np.diff(np.concatenate([[0], frames < SILENCE, [0]]))
    pauses = [
        (end - start, end)
        for start, end in zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1))
        if start > 0 and end < len(frames)
    ]
    pauses.sort(reverse=True)
    between, inside = pauses[: count - 1], pauses[count - 1 :]
    longest = inside[0][0] if inside else 0
    if len(between) < count - 1 or (
        between and between[-1][0] - longest < MARGIN * RATE / FRAME
    ):
        sys.exit(f"{recording.name}: cannot tell its {count} sentences apart")
    return [0, *sorted(round(int(end) * FRAME / RATE, 2) for _, end in between)]


def save_starts(story: str) -> None:
    recording = generate.OUTPUT / f"{story}.ogg"
    starts = sentence_starts(recording, len(generate.story_lines(story)))
    recording.with_suffix(".json").write_text(
        json.dumps(starts) + "\n", encoding="utf-8", newline="\n"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stories", nargs="*", metavar="story-id")
    stories = parser.parse_args().stories or sorted(
        file.stem for file in generate.OUTPUT.glob("*.ogg")
    )
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(save_starts, stories))
    print(f"Saved the sentence starts of {len(stories)} recordings")


if __name__ == "__main__":
    main()
