import { describe, expect, it } from 'vitest';
import type { CourseLesson } from '@/entities/course/model/courseTypes.ts';
import { collectVocabulary } from '@/entities/course/model/collectVocabulary.ts';

const lessons: CourseLesson[] = [
  {
    id: 1,
    exercises: ['words'],
    dialogues: {},
    words: [
      { zh: '你好', py: 'nǐ hǎo', en: 'hello from the lesson' },
      { zh: 'AI', py: 'AI', en: 'not Chinese' },
    ],
  },
];

describe('collectVocabulary', () => {
  it('keeps Chinese lesson words and lets later entries overwrite them', () => {
    const words = collectVocabulary(lessons, [
      { w: '你好', py: 'nǐ hǎo', en: 'hello' },
      { w: '学生', py: 'xuésheng', en: 'student' },
    ]);
    expect(words.get('你好')).toEqual({ w: '你好', py: 'nǐ hǎo', en: 'hello' });
    expect(words.get('学生')?.en).toBe('student');
    expect(words.has('AI')).toBe(false);
  });
});
