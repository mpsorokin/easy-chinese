import { expect, it } from 'vitest';
import { checkNeed } from '@/entities/story-path/model/needs.ts';
import { need } from '@/entities/story-path/model/tasks.ts';

const busy = need('Says that you are busy', '忙', '没空', '!有空');

it.each([
  ['我明天很忙。你呢？', 'found'],
  ['明天我没空', 'found'],
  ['我明天忙不忙？我很忙。', 'found'],
  ['我不但忙，还很累', 'found'],
  ['我不累，很忙', 'found'],
  ['我明天不忙。你呢？', 'opposite'],
  ['我明天不太忙', 'opposite'],
  ['我 不 忙', 'opposite'],
  ['我不是很忙', 'opposite'],
  ['我不觉得忙', 'opposite'],
  ['我明天有空', 'opposite'],
  ['你呢？', 'missing'],
] as const)('%s → busy is %s', (answer, state) => {
  expect(checkNeed(answer, busy)).toBe(state);
});

it('tells who somebody is from who they are not', () => {
  const student = need('Says who you are', '是学生');
  const notTeacher = need('Says who you are not', '不是老师', '!是老师');
  expect(checkNeed('我不是老师我是学生', student)).toBe('found');
  expect(checkNeed('我不是老师我是学生', notTeacher)).toBe('found');
  expect(checkNeed('我不是学生，我是老师', student)).toBe('opposite');
  expect(checkNeed('我不是学生，我是老师', notTeacher)).toBe('opposite');
  expect(checkNeed('我不是英语老师', need('Is a teacher', '老师'))).toBe(
    'opposite',
  );
});

it('takes a question with both halves as a question', () => {
  const time = need('Asks if it suits', '有时间', '方便');
  expect(checkNeed('星期六你有没有时间？', time)).toBe('found');
  expect(checkNeed('你方不方便？', time)).toBe('found');
  expect(checkNeed('我没有时间', time)).toBe('opposite');
});

it('finds a mention in a denial too', () => {
  const missing = need('Says what is missing', '~菜', '!有菜');
  expect(checkNeed('家里没有菜', missing)).toBe('found');
  expect(checkNeed('我们需要菜', missing)).toBe('found');
  expect(checkNeed('家里有菜', missing)).toBe('opposite');
});

it('reads a time written with either colon', () => {
  const time = need('Gives the time', '6:30');
  expect(checkNeed('6：30见', time)).toBe('found');
});
