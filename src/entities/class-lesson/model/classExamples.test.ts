import { describe, expect, it } from 'vitest';
import { classSentences } from '@/entities/class-lesson/data/classSentences.ts';
import {
  EXAMPLES_PER_WORD,
  loadClassExamples,
} from '@/entities/class-lesson/model/classExamples.ts';
import { parseSentence } from '@/entities/class-lesson/model/sentence.ts';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';

const classExamples = await loadClassExamples();
const lines = classSentences.trim().split('\n');
const sentences = lines.map(parseSentence);
const lessonWords = classLessons.flatMap((lesson) =>
  classTranslationWords(lesson).map((word) => ({ ...word, lesson: lesson.id })),
);
const HAN = /\p{Script=Han}/u;
const syllables = (py: string) =>
  py
    .replace(/[?.!,;:]/g, '')
    .split(' ')
    .filter(Boolean);

describe('the sentences of the class flashcards', () => {
  it('are complete, unique and carry one syllable per character', () => {
    expect(new Set(sentences.map(({ zh }) => zh)).size).toBe(sentences.length);
    for (const [i, { zh, py, en }] of sentences.entries()) {
      expect(lines[i]!.split('|'), zh).toHaveLength(3);
      expect(en, zh).toMatch(/^[\x20-\x7e]+[.?!]$/);
      const han = [...zh].filter((ch) => HAN.test(ch));
      expect(syllables(py), zh).toHaveLength(han.length);
    }
  });

  it('read the class words as the vocabulary does', () => {
    const readings = new Map(lessonWords.map(({ w, py }) => [w, py]));
    // 一 and 不 change their tone in speech; 儿 is written as a syllable of its own.
    const plain = (w: string, py: string) => {
      const joined = py.toLowerCase().replace(/[\s'’]/g, '');
      return /[一不]/u.test(w)
        ? joined.normalize('NFD').replace(/\p{M}/gu, '')
        : joined;
    };
    for (const { zh, py, words } of sentences) {
      const all = syllables(py);
      for (const { w, start } of words) {
        const reading = readings.get(w);
        if (!reading || w.endsWith('儿')) continue;
        const from = [...zh.slice(0, start)].filter((ch) =>
          HAN.test(ch),
        ).length;
        const spoken = all.slice(from, from + w.length).join('');
        expect.soft(plain(w, spoken), `${w}: ${zh}`).toBe(plain(w, reading));
      }
    }
  });

  it('give every word of every lesson eight examples with the word marked', () => {
    const missing = lessonWords.flatMap(({ w, lesson }) => {
      const examples = classExamples(w, lesson);
      for (const { zh, marks } of examples) {
        const marked = [...marks].map((i) => zh[i]).join('');
        expect(marked.replaceAll(w, ''), `${w}: ${zh}`).toBe('');
        expect(marks.size).toBeGreaterThan(0);
      }
      return examples.length < EXAMPLES_PER_WORD
        ? [`${w} ${examples.length}`]
        : [];
    });
    expect(missing).toEqual([]);
  });

  it('mark a word only where it stands by itself', () => {
    expect(parseSentence('他 不+是 好 人。|a|b')).toEqual({
      zh: '他不是好人。',
      py: 'a',
      en: 'b',
      tokens: ['他', '不是', '好', '人', '。'],
      words: [
        { w: '他', start: 0 },
        { w: '不是', start: 1 },
        { w: '不', start: 1, part: true },
        { w: '是', start: 2, part: true },
        { w: '好', start: 3 },
        { w: '人', start: 4 },
      ],
    });
  });
});
