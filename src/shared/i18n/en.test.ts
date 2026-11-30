import { expect, test } from 'vitest';
import { stars, t } from '@/shared/i18n/en.ts';
import { isDialogueExercise } from '@/entities/course/model/courseLessons.ts';

test('exercise titles are generated for any number', () => {
  expect(t.courseExercises('exercise1')).toBe('Exercise 1');
  expect(t.courseExercises('exercise42')).toBe('Exercise 42');
  expect(t.courseExercises('words')).toBe('Words');
});

test('Chinese exercise subtitles use Chinese numerals', () => {
  expect(t.courseExerciseChinese('exercise1')).toBe('练习一');
  expect(t.courseExerciseChinese('exercise10')).toBe('练习十');
  expect(t.courseExerciseChinese('exercise12')).toBe('练习十二');
  expect(t.courseExerciseChinese('exercise27')).toBe('练习二十七');
  expect(t.courseExerciseChinese('exercise40')).toBe('练习四十');
  expect(t.courseExerciseChinese('words')).toBe('生词');
});

test('Chinese numerals in exercise and lesson titles', () => {
  expect(t.courseExerciseChinese('exercise0')).toBe('练习零');
  expect(t.courseExerciseChinese('exercise100')).toBe('练习100');
  expect(t.journey.lessonZh(2)).toBe('第二课');
});

test('counts pick the singular or the plural', () => {
  expect(t.readingLines(1)).toBe('1 sentence');
  expect(t.readingLines(0)).toBe('0 sentences');
  expect(t.lessonChars(2)).toBe('2 characters');
  expect(t.lessonWords(1)).toBe('1 word');
  expect(t.vocabularyResultCount(1, true)).toBe('1 result');
  expect(t.vocabularyResultCount(3, false)).toBe('3 words');
  expect(t.readingCoverage(80, 1)).toBe('80% known · 1 new word');
  expect(t.readingCoverage(0, 2)).toBe('0% known · 2 new words');

  expect(t.stats.homeMeta(0, 1, 2)).toBe('1 known word · 2 characters written');
  expect(t.stats.homeMeta(3, 4, 1)).toBe(
    '3-day streak · 4 known words · 1 character written',
  );
  expect(t.stats.streakValue(1)).toBe('1 day');
  expect(t.stats.dayTitle('Mon', 10, 1, 2)).toContain('1 character');
  expect(t.stats.reviewCount(2)).toBe('2 items ready to review');
  expect(t.stats.charLabel('你', 2, 1)).toContain('1 attempt');
});

test('grades choose the summary wording', () => {
  expect(t.quizDone(3)).toBe('Excellent!');
  expect(t.quizDone(2)).toBe('Good job!');
  expect(t.quizDone(1)).toBe('Worth repeating');
  expect(t.summaryTitle(3)).toContain('Excellent');
  expect(t.summaryTitle(2)).toBe('Nicely done!');
  expect(t.summaryTitle(1)).toBe('Copybook complete');
  expect(t.setDoneDetails(1)).toContain('1 character ');
  expect(t.setDoneDetails(2)).toContain('2 characters');
});

test('journey, print and status formatters', () => {
  expect(t.journey.streak(1)).toBe('1 day');
  expect(t.journey.streak(4)).toBe('4 days');
  expect(t.journey.xpShort(12, 10)).toBe('10/10');
  expect(t.journey.xpShort(3, 10)).toBe('3/10');
  expect(t.journey.nodeTitle('Learn', 2)).toBe('Learn · Part 2');
  expect(t.journey.nodeTitle('Review')).toBe('Review');
  expect(t.printWords(['一', '二'], '1')).not.toContain('…');
  expect(
    t.printWords(['一', '二', '三', '四', '五', '六', '七'], '1'),
  ).toContain('…');
  expect(t.presetTitle('1-2')).toBe('HSK 1–2 basics');
  expect(t.status.step(2, 'TRACE')).toBe('Step 2: trace');
  expect(stars(2)).toBe('★★☆');
  expect(stars(1, 1)).toBe('★');
});

test('the remaining formatters keep their wording', () => {
  const lines = [
    t.listenCharacter('你'),
    t.characterOf(1, 4),
    t.readingLessons(1, 3),
    t.readingSentence(2, 8),
    t.readingListenSentence(3),
    t.wordStatusLabel('你好'),
    t.wordWritten(2),
    t.wordMemory(1, 5),
    t.stats.todayValue(20, 50),
    t.stats.activeDaysValue(4, 8),
    t.stats.lastWeeks(8),
    t.stats.activityLabel(4, 8),
    t.stats.coverageValue(3, 10),
    t.levelMeta(5, 2),
    t.topicsDone(1, 4),
    t.lessonsProgress(2, 7),
    t.chooseHskLevel('Write'),
    t.levelTitle('1'),
    t.lessonN(3),
    t.exercisesDone(1, 6),
    t.partN(2),
    t.continueLesson(2, 5),
    t.stepOfTotal(2, 5),
    t.courseExercisesAvailable(3, 6),
    t.listenDialogueLine(4),
    t.writeProgress(1, 4),
    t.charOfWord(2, 3),
    t.wordWritingProgress(1, 3),
    t.wordWritingCharacters(2, 3),
    t.wordWritingContinue(1, 3),
    t.wordWritingStars(2),
    t.wordWritingScore(2, 3, 1),
    t.quizScore(4, 5),
    t.journey.xpLabel(10, 20),
    t.journey.partial(1, 4),
    t.journey.streakDays(3),
    t.journey.stepsDone(2, 4),
    t.journey.reviewDue(1),
    t.journey.practiceTitle(1, 2),
    t.journey.checkpointTitle(1),
    t.journey.xpGained(15),
    t.strokeCount(1),
    t.strokeTitle(3),
    t.stepOf(1, 3),
    t.summaryDetails({ c: '你', py: 'nǐ', en: 'you' }, 0),
    t.status.correct(1, 4),
    t.status.mistake(2),
    t.status.finished(0),
    t.status.hintFor(2),
    t.hintChars(12),
    t.hintWritingChars(12),
    t.addAll(5),
    t.notInLevel('龙', '1'),
    t.selected(2, 12),
    t.remove('你'),
    t.printMeta(1),
    t.printMeta(3),
    t.pdfTitle('1'),
    t.printTag(2, '1'),
    t.printDone(1),
    t.presetMeta(8),
    t.presetPrintMeta(8),
  ];
  expect(lines).toMatchInlineSnapshot(`
    [
      "Listen to 你",
      "Character 1 of 4",
      "HSK Lessons 1–3",
      "Sentence 2 of 8",
      "Play from sentence 3",
      "Status for 你好",
      "Written: 2 of 3 stars for every character",
      "Quiz memory: 1 of 5",
      "20 / 50 XP",
      "4 in 8 weeks",
      "Last 8 weeks",
      "4 active days in the last 8 weeks",
      "3 / 10",
      "5 characters · 2 words",
      "1 of 4 topics",
      "2 / 7 lessons",
      "Write · Choose HSK level",
      "HSK 1",
      "Lesson 3",
      "1/6",
      "Part 2",
      "Continue lesson · 2 / 5",
      "2 / 5",
      "3 of 6 exercises available",
      "Listen to line 4",
      "1/4 characters",
      "character 2 of 3",
      "1/3 repetitions",
      "2/3 characters",
      "Continue · 1/3",
      "2 out of 3 stars",
      "2/3 clean repetitions · 1 stroke error",
      "Correct answers: 4 of 5",
      "Today: 10 of 20 XP",
      "1/4",
      "3-day streak",
      "2 / 4 steps",
      "1 item to review",
      "Lesson 1 · Part 2 · Practice",
      "Lesson 1 · Checkpoint",
      "+15 XP",
      "1 stroke",
      "Stroke 3",
      "Step 1 of 3",
      "你 · nǐ — you. Total mistakes: 0.",
      "Stroke 1 of 4 ✓ — next is stroke 2",
      "Not quite — repeat stroke 2",
      "Done. Mistakes: 0",
      "Hint: stroke 2",
      "Tap characters to choose 1–12, then write or print them.",
      "Choose 1–12 characters, then tap Write.",
      "+ Add all 5",
      "Not in HSK 1, skipped: 龙",
      "2 / 12",
      "Remove 你",
      "1 character",
      "3 characters, in the order you picked them",
      "HSK 1 Writing Worksheet",
      "HSK 1 · 2 strokes",
      "Done: 1 page",
      "8 characters · stroke order · practice grid",
      "8 characters, in list order",
    ]
  `);
});

test('any exerciseN is a dialogue exercise', () => {
  expect(isDialogueExercise('exercise28')).toBe(true);
  expect(isDialogueExercise('exercise150')).toBe(true);
  expect(isDialogueExercise('exercise0')).toBe(false);
  expect(isDialogueExercise('exercise')).toBe(false);
  expect(isDialogueExercise('words')).toBe(false);
});
