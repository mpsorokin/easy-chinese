// localStorage keys owned by the lesson pages (same `hanzi:` prefix as the rest of the app).
import { appStore } from '@/shared/lib/index.ts';

type LessonStorage = {
  lastLesson: string; // last opened topic, as lessonKey "1:3"
};

export const lessonStore = appStore<LessonStorage>();
