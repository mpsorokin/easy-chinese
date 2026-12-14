// Vite plugin: `lessonNN.md?class-summary` is the heading and vocabulary of a class notes
// file as a string module (src/entities/class-lesson/lib/classSummary.ts); the full text
// loads with `?raw` on the lesson page only. Used by vite.config.ts, and by the e2e tests
// that load the lesson module through their own Vite server.
import { readFile } from 'node:fs/promises';
import type { Plugin } from 'vite';
import {
  CLASS_SUMMARY_QUERY,
  classSummary,
} from '../src/entities/class-lesson/lib/classSummary.ts';

export function classLessonSummary(): Plugin {
  return {
    name: 'class-lesson-summary',
    enforce: 'pre',
    async load(id) {
      const [file = '', query] = id.split('?');
      if (query !== CLASS_SUMMARY_QUERY || !file.endsWith('.md')) return;
      this.addWatchFile(file);
      const source = await readFile(file, 'utf8');
      return `export default ${JSON.stringify(classSummary(source))};`;
    },
  };
}
