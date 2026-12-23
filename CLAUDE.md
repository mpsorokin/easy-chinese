# Easy Chinese

## Commit messages

Use Conventional Commits; a post-commit hook bumps `"version"` in `package.json` on every commit (major/minor/patch by type).
The full rule, with types and examples, is in `.cursor/rules/commit-messages.mdc`.

## Tooling

Run checks only through the `package.json` scripts: `npm run lint` (oxlint), `npm run lint:fsd` (steiger), `npm run format:check` / `npm run format` (oxfmt), `npm run typecheck`, `npm run test` (vitest), `npm run build`, or `npm run check` for all of them.
Never call tools the project does not use, such as `npx prettier` or `npx eslint`: they are not configured here and their output (or `--write`) conflicts with oxfmt/oxlint.

## Story recordings (Play Pro)

Record reading stories only in the chosen voice, **Qwen3-TTS, Serena**: `uv run record.py <story-id>` in `tts-comparison/` (details in its README). It saves `story-audio/<story-id>.ogg`, and the app finds the file by itself.
Do not use `melotts/generate.py` or the other voices of `tts-comparison/` for the app: they are kept only for comparison.
