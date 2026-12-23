"""Picks the best take of every voice and builds the page to listen to them.

Usage (see README.md): uv run page.py    after voices.py and measure.py
Writes samples/<voice>.ogg (Opus, 64 kb/s) and index.html.
"""

import html
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "melotts"))
import generate
import soundfile

from voices import BITRATE, FILTERS

# Voice: title, what it is, licence.
VOICES = {
    "melotts": ("MeloTTS", "The first voice of the app. 48 kb/s", "MIT"),
    "kokoro": ("Kokoro 82M", "Very small and fast, voice zf_001", "Apache 2.0"),
    "cosyvoice3": ("CosyVoice 3", "0.5B, copies a sample voice", "Apache 2.0"),
    "cosyvoice3-rl": ("CosyVoice 3 RL", "The same, tuned for accuracy", "Apache 2.0"),
    "cosyvoice3-happy": ("CosyVoice 3, happy", "Asked to sound very happy", "Apache 2.0"),
    "indextts2.5": ("IndexTTS 2.5", "0.8B, copies the same voice", "Bilibili licence"),
    "voxcpm2": ("VoxCPM2", "2B, voice made from a description", "Apache 2.0"),
    "qwen3-serena": ("Qwen3-TTS, Serena", "In the app now. 1.7B, warm young voice", "Apache 2.0"),
    "qwen3-vivian": ("Qwen3-TTS, Vivian", "1.7B, bright young voice", "Apache 2.0"),
}
PAGE = """<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Story voices</title>
<style>
  :root {{ color-scheme: light dark; --line: light-dark(#dccfba, #46403a);
    --card: light-dark(#fffdf8, #24211e); --muted: light-dark(#6b5a4c, #b9aa9c); }}
  body {{ max-width: 760px; margin: 0 auto; padding: 20px 14px 48px;
    background: light-dark(#f7f2e8, #181614); color: light-dark(#241a14, #f3ebe0);
    font: 16px/1.5 system-ui, sans-serif; }}
  h1 {{ margin: 0; font-size: 1.7rem; }}
  p {{ margin: 4px 0; color: var(--muted); }}
  article {{ margin-top: 14px; padding: 14px; border: 1px solid var(--line);
    border-radius: 14px; background: var(--card); }}
  h2 {{ margin: 0; font-size: 1.15rem; }}
  audio {{ width: 100%; margin: 10px 0 6px; }}
  dl {{ display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0; font-size: .875rem; }}
  dl div {{ display: flex; gap: 6px; }}
  dt {{ color: var(--muted); }}
  dd {{ margin: 0; font-weight: 650; font-variant-numeric: tabular-nums; }}
  [role=tablist] {{ display: flex; gap: 8px; margin-bottom: 16px; }}
  [role=tab] {{ padding: 8px 16px; border: 1px solid var(--line); border-radius: 999px;
    background: none; color: inherit; font: inherit; cursor: pointer; }}
  [role=tab][aria-selected=true] {{ background: var(--card); font-weight: 650;
    border-color: currentColor; }}
  .pair {{ display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }}
  .pair audio {{ margin: 2px 0 6px; }}
</style>
<div role="tablist" aria-label="Voices">
<button type="button" role="tab" id="tab-all" aria-controls="all">All voices</button>
<button type="button" role="tab" id="tab-rtx2050" aria-controls="rtx2050">RTX 2050, 4 GB</button>
</div>
<section id="all" role="tabpanel" aria-labelledby="tab-all">
<h1>Story voices <span lang="zh">我们几点见？</span></h1>
<p>The same story, equally loud, liveliest voice first. Starting one stops the others.</p>
<p>Pitch range: how far the melody moves, more is livelier. Misheard: syllables of {total}
that speech recognition got wrong, in silence and in loud noise, fewer is clearer.</p>
{cards}
</section>
{rtx2050}
<script>
  const players = document.querySelectorAll('audio');
  for (const player of players)
    player.addEventListener('play', () => {{
      for (const other of players) if (other !== player) other.pause();
    }});
  const tabs = document.querySelectorAll('[role=tab]');
  const show = (name) => {{
    for (const tab of tabs) {{
      const chosen = tab.getAttribute('aria-controls') === name;
      tab.setAttribute('aria-selected', chosen);
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !chosen;
    }}
  }};
  for (const tab of tabs)
    tab.addEventListener('click', () => {{
      for (const player of players) player.pause();
      show(tab.getAttribute('aria-controls'));
      history.replaceState(null, '', `#${{tab.id}}`);
    }});
  show(location.hash === '#tab-rtx2050' ? 'rtx2050' : 'all');
</script>
</html>
"""
CARD = """<article>
<h2>{title}</h2>
<p>{about} · {licence}</p>
<audio controls preload="none" src="samples/{voice}.ogg" aria-label="{title}"></audio>
<dl>
<div><dt>Pitch range</dt><dd>{range:.1f} semitones</dd></div>
<div><dt>Misheard</dt><dd>{wrong} / {noisy}</dd></div>
<div><dt>Speed</dt><dd>{rate:.1f} syllables/s</dd></div>
</dl>
</article>"""


def main() -> None:
    results = json.loads((HERE / ".takes" / "results.json").read_text(encoding="utf8"))
    samples = HERE / "samples"
    samples.mkdir(exist_ok=True)
    generate.BITRATE = BITRATE
    generate.FILTERS = FILTERS
    chosen = {}
    for voice in VOICES:
        takes = {n: r for n, r in results.items() if n.rpartition("-")[0] == voice}
        if not takes:
            print(f"No takes of {voice}")
            continue
        name, best = min(
            takes.items(), key=lambda t: (t[1]["wrong"], t[1]["noisy"], -t[1]["movement"])
        )
        chosen[voice] = best
        target = samples / f"{voice}.ogg"
        # The recording the app had: melotts/generate.py makes it again. Not encoded twice.
        if voice != "melotts":
            audio, rate = soundfile.read(HERE / ".takes" / f"{name}.wav", dtype="float32")
            generate.save_ogg(audio, rate, target)
        print(voice, name, target.stat().st_size // 1024, "KB")
    cards = []
    for voice, r in sorted(chosen.items(), key=lambda item: -item[1]["range"]):
        title, about, licence = (html.escape(text) for text in VOICES[voice])
        cards.append(CARD.format(voice=voice, title=title, about=about, licence=licence, **r))
    # The second tab is written by hand, with recordings of its own in samples/rtx2050/.
    rtx2050 = (HERE / "rtx2050.html").read_text(encoding="utf8").rstrip()
    page = PAGE.format(total=140, cards="\n".join(cards), rtx2050=rtx2050)
    (HERE / "index.html").write_text(page, encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
