"""Records reading stories for the app in the chosen voice: Qwen3-TTS, Serena.

Usage (see README.md): uv run record.py <story-id> [<story-id> ...] [--seed 2]
Saves story-audio/<id>.ogg, which gives the story the Play Pro button, and <id>.json with the
start of every sentence (timings.py), by which the app marks the one being read.
"""

import argparse

from timings import save_starts
from voices import BITRATE, FILTERS, generate, qwen, read_story


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stories", nargs="+", metavar="story-id")
    parser.add_argument("--seed", type=int, default=1, help="another reading")
    args = parser.parse_args()
    for story in args.stories:
        generate.story_lines(story)  # a wrong name stops here, before the model loads

    generate.BITRATE = BITRATE
    generate.FILTERS = FILTERS
    say, rate = qwen("Serena")
    for story in args.stories:
        audio = read_story(story, say, rate, args.seed)
        target = generate.OUTPUT / f"{story}.ogg"
        generate.save_ogg(audio, rate, target)
        save_starts(story)
        print(f"Saved {target} ({len(audio) / rate:.1f} s)")


if __name__ == "__main__":
    main()
