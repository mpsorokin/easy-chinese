# Easy Chinese

## Commit messages

Use Conventional Commits; a post-commit hook bumps `"version"` in `package.json` on every commit (major/minor/patch by type).
The full rule, with types and examples, is in `.cursor/rules/commit-messages.mdc`.

## Tooling

Run checks only through the `package.json` scripts: `npm run lint` (oxlint), `npm run lint:fsd` (steiger), `npm run format:check` / `npm run format` (oxfmt), `npm run typecheck`, `npm run test` (vitest), `npm run build`, or `npm run check` for all of them.
Never call tools the project does not use, such as `npx prettier` or `npx eslint`: they are not configured here and their output (or `--write`) conflicts with oxfmt/oxlint.

## Grammar units

Before adding or changing a unit of the grammar course, read `.cursor/rules/grammar-units.mdc`: the steps, the format of the Chinese lines, how many examples and exercises, and what depends on the unit.

## Long texts

Before adding or changing a long text (`/reading/long-text`), read `.cursor/rules/long-texts.mdc`.
Add it in two stages: first everything except the grammar (text, chapters, topics, covers, recording), then stop. The grammar is added only when the user asks for it.

## Story recordings (Play Pro)

Record reading stories only in the chosen voice, **Qwen3-TTS, Serena**: `uv run record.py <story-id>` in `tts-comparison/` (details in its README). It saves `story-audio/<story-id>.ogg` and the start of every sentence (`<story-id>.json`), and the app finds the files by itself.
The one exception is a long text (`/reading/long-text`): its chapters are cut from its own recording, see `.cursor/rules/long-texts.mdc`.
Do not use `melotts/generate.py` or the other voices of `tts-comparison/` for the app: they are kept only for comparison.
