import { Link, Navigate, useSearchParams } from 'react-router';
import HskChars from '@/pages/hsk-level/ui/HskChars.tsx';
import { useProgress } from '@/entities/practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { usePersistentState } from '@/shared/lib/index.ts';
import { Seg } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { JourneyMap } from '@/widgets/journey/index.ts';
import { hskSelectionKey, hskStore } from '@/entities/hanzi/index.ts';
import writingArt from '@/shared/art/home/writing.webp';
import printerArt from '@/shared/art/home/printer.webp';
import LevelSummary from '@/pages/hsk-level/ui/LevelSummary.tsx';
import {
  courseLessonPath,
  lessonPath,
  hskPath,
  levelCharsPath,
} from '@/shared/config/index.ts';
import {
  COURSE_LESSONS,
  lessonStore,
  useLevelParam,
  continueIndex,
  lessonsDone,
  normalizeLessonKey,
  statusOf,
} from '@/entities/course/index.ts';
import {
  COURSE_LESSON_PREVIEWS,
  TOPIC_ART,
} from '@/pages/hsk-level/model/levelCards.ts';
import { art } from '@/shared/art/index.ts';
import LevelCard from '@/pages/hsk-level/ui/LevelCard.tsx';
import '@/shared/ui/page.css';
import '@/pages/hsk-level/ui/level.css';

type Tab = 'journey' | 'lessons' | 'topics' | 'chars';
const TABS = [
  ['journey', t.tabJourney],
  ['lessons', t.tabLessons],
  ['topics', t.tabTopics],
  ['chars', t.tabAllChars],
] as const;

// URL value → tab; no or unknown value opens Topics (the themed list older links point to).
const toTab = (raw: string | null): Tab =>
  raw === 'journey' || raw === 'lessons' || raw === 'chars' ? raw : 'topics';

// One HSK level: lessons, its themed topics, or the full character list with Write / Print PDF.
// The tab lives in the URL (?tab=lessons, ?tab=chars) so links can open it directly.
export default function LevelPage() {
  const level = useLevelParam();
  const [params, setParams] = useSearchParams();
  const tab = toTab(params.get('tab'));
  const writingOnly = tab === 'chars' && params.get('mode') === 'write';
  const { progress } = useProgress();
  const [lastLesson] = usePersistentState(
    lessonStore,
    'lastLesson',
    normalizeLessonKey,
  );

  if (!level) return <Navigate to="/" replace />;

  const next = continueIndex(level, progress, lastLesson);
  const done = lessonsDone(level, progress);

  return (
    <main className="app page-frame hsk-level">
      <div className="hsk-screen">
        <PageToolbar
          back={{ to: hskPath, icon: 'chevron', children: t.allLevels }}
        >
          <h1 className="level-name">{t.levelTitle(level.id)}</h1>
        </PageToolbar>
        {tab !== 'chars' && (
          <>
            <LevelSummary level={level} done={done} />
            <section className="level-tools">
              <h2>{t.writingTools}</h2>
              <Link
                to={levelCharsPath(level.id, 'write')}
                onClick={() =>
                  hskStore.set(hskSelectionKey(level.id, true), [])
                }
              >
                <img
                  src={writingArt}
                  alt=""
                  width={272}
                  height={272}
                  decoding="async"
                />
                {t.freeWrite}
              </Link>
              <Link to={levelCharsPath(level.id)}>
                <img
                  src={printerArt}
                  alt=""
                  width={272}
                  height={272}
                  decoding="async"
                />
                {t.printPdf}
              </Link>
            </section>
          </>
        )}

        <div className="hsk-tabs">
          <Seg
            value={tab}
            options={TABS}
            onChange={(v) =>
              setParams(v === 'topics' ? {} : { tab: v }, {
                replace: true,
                preventScrollReset: true,
              })
            }
          />
        </div>

        {tab === 'journey' ? (
          <JourneyMap level={level} progress={progress} />
        ) : tab === 'chars' ? (
          <HskChars
            key={`${level.id}:${writingOnly}`}
            level={level}
            writingOnly={writingOnly}
          />
        ) : tab === 'lessons' ? (
          <ol className="lesson-list">
            {COURSE_LESSONS.map((lesson) => {
              const preview = COURSE_LESSON_PREVIEWS[lesson.id];
              return (
                <li key={lesson.id}>
                  <LevelCard
                    variant="lesson"
                    to={courseLessonPath(level.id, lesson.id)}
                    number={lesson.id}
                    title={
                      <>
                        {t.lessonN(lesson.id)}
                        {preview && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span lang="zh-Hans">{preview.title}</span>
                          </>
                        )}
                      </>
                    }
                    preview={preview?.words}
                    art={preview && { src: preview.art }}
                  />
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className="lesson-list">
            {level.lessons.map((topic, index) => (
              <li key={topic.id}>
                <LevelCard
                  variant="topic"
                  to={lessonPath(level.id, topic.id)}
                  number={topic.id}
                  title={topic.title}
                  preview={topic.chars.join('')}
                  art={{
                    src: TOPIC_ART[topic.id - 1] ?? art('hills'),
                    style:
                      topic.id === 7
                        ? 'dates'
                        : topic.id >= 8
                          ? 'vignette'
                          : undefined,
                    loading: index < 7 ? 'eager' : 'lazy',
                  }}
                  progress={statusOf(progress, level, index)}
                  next={index === next}
                />
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}
