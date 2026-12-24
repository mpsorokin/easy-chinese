import { describe, expect, it } from 'vitest';
import { checkAnswer, normalizeAnswer } from './textAnswer.ts';

const question = {
  answer: '我明天晚上八点学习汉语。',
  accept: [
    '我(明天晚上|明晚)八点[(要|会)](学习|学)(汉语|中文)',
    '(明天晚上|明晚)八点我(学习|学)(汉语|中文)',
  ],
};

describe('checkAnswer', () => {
  it.each([
    '我明天晚上八点学习汉语。',
    '我明天晚上八点学习汉语',
    ' 我 明天 晚上 八点 学习 汉语！',
    '我明晚八点学中文',
    '我明天晚上八点要学习汉语',
    '明天晚上八点，我学习汉语。',
    '我明天晚上8点学习汉语',
    '我明天晚上８点学习汉语',
    '我明天晚上8:00学习汉语',
  ])('takes %s', (typed) => {
    expect(checkAnswer(question, typed)).toBe('right');
  });

  it('tells the right characters in another order from other mistakes', () => {
    expect(checkAnswer(question, '我学习汉语明天晚上八点')).toBe('order');
    expect(checkAnswer(question, '我八点明天晚上学习汉语')).toBe('order');
    expect(checkAnswer(question, '我明天晚上学习汉语')).toBe('different');
    expect(checkAnswer(question, '')).toBe('different');
  });

  it('matches the whole answer only', () => {
    expect(checkAnswer(question, '不我明晚八点学中文')).toBe('different');
    expect(checkAnswer(question, '我明晚八点学中文了')).toBe('different');
  });

  it('reads two o’clock in digits as 两点 and never takes 二点', () => {
    const two = { answer: '两点', accept: [] };
    expect(checkAnswer(two, '2点')).toBe('right');
    expect(checkAnswer(two, '二点')).toBe('different');
    expect(normalizeAnswer('2:30')).toBe('两点三十分');
    expect(normalizeAnswer('12:05')).toBe('十二点零五分');
  });

  it('wants characters where writing the number is the point', () => {
    const half = { answer: '七点半', accept: ['七点三十[分]'] };
    expect(checkAnswer({ ...half, exact: true }, '7点30分')).toBe('different');
    expect(checkAnswer({ ...half, exact: true }, '七点三十')).toBe('right');
    expect(checkAnswer(half, '7:30')).toBe('right');
  });
});
