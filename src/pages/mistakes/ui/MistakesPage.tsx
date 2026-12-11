import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { classLesson } from '@/entities/class-lesson/index.ts';
import {
  getProgress,
  isMistakeMode,
  loadSessions,
  mistakeModes,
  useProgress,
  type MistakeMode,
} from '@/entities/practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  classesPath,
  classMistakesPath,
  classPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import {
  buildMistakesReview,
  reviewSummary,
} from '@/pages/mistakes/model/mistakeReview.ts';
import '@/pages/mistakes/ui/mistakes.css';

const sessionKey = (mode: MistakeMode, lesson: number) =>
  `mistakes:${lesson}:${mode}`;
const formatIcons = {
  mixed: 'restart',
  meaning: 'book',
  listening: 'volume',
  word: 'layers',
  writing: 'brush',
  sentence: 'layers',
} as const;

export default function MistakesPage() {
  const { lesson: lessonParam, format } = useParams();
  const lesson = classLesson(lessonParam);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const { id } = lesson;
  const path = classMistakesPath(id);
  if (format !== undefined) {
    if (!isMistakeMode(format)) return <Navigate to={path} replace />;
    return (
      <QuizPage
        key={sessionKey(format, id)}
        session={sessionKey(format, id)}
        title={t.mistakes.modes[format]}
        subtitle={<p className="mistakes-context">{t.classMistakes}</p>}
        className="mistakes-quiz"
        closeIcon={<WriteIcon name="back" />}
        back={path}
        exitLabel={t.classMistakes}
        instructions={<p className="mistakes-review-rule">{t.mistakes.rule}</p>}
        build={() => buildMistakesReview(getProgress().mistakes, format, id)}
      />
    );
  }
  return <MistakesList key={path} lesson={id} path={path} />;
}

function MistakesList({ lesson, path }: { lesson: number; path: string }) {
  const { progress } = useProgress();
  const { rows, counts } = useMemo(
    () => reviewSummary(progress.mistakes, lesson),
    [progress.mistakes, lesson],
  );
  const { quiz } = loadSessions();
  const rounds = mistakeModes.flatMap((mode) => {
    const saved = quiz[sessionKey(mode, lesson)];
    const count = counts.get(mode) ?? 0;
    return saved || count
      ? [{ mode, saved, count: saved?.questions.length ?? count }]
      : [];
  });
  const mixed = rounds.find(({ mode }) => mode === 'mixed');
  const formats = rounds.filter(({ mode }) => mode !== 'mixed');
  const total = rows.reduce((sum, { count }) => sum + count, 0);

  return (
    <main className="app page-frame mistakes-page">
      <PageToolbar
        back={{ to: classPath(lesson), children: t.classBackToLesson }}
      />
      <header className="mistakes-heading">
        <p className="mistakes-context">{t.lessonN(lesson)}</p>
        <h1>{t.classMistakes}</h1>
        {total > 0 && (
          <p className="mistakes-meta">{t.mistakes.total(total)}</p>
        )}
      </header>

      {mixed && (
        <Link className="mistakes-mixed" to={`${path}/mixed`}>
          <span className="mistakes-mixed-title">
            <span className="mistakes-icon">
              <WriteIcon name={formatIcons.mixed} />
            </span>
            <span>
              <strong>{t.mistakes.modes.mixed}</strong>
              <span className="mistakes-meta">
                {t.mistakes.questions(mixed.count)}
              </span>
            </span>
          </span>
          <span className="mistakes-start">
            {mixed.saved ? t.mistakes.resume : t.mistakes.start}
            <WriteIcon name="arrow" />
          </span>
        </Link>
      )}

      {formats.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-formats-title"
        >
          <h2 id="mistakes-formats-title">{t.mistakes.formats}</h2>
          <div className="mistakes-modes">
            {formats.map(({ mode, count, saved }) => (
              <Link key={mode} className="mistakes-mode" to={`${path}/${mode}`}>
                <span className="mistakes-icon">
                  <WriteIcon name={formatIcons[mode]} />
                </span>
                <span>
                  <strong>{t.mistakes.modes[mode]}</strong>
                  <span className="mistakes-meta">
                    {saved ? t.mistakes.resume : t.mistakes.questions(count)}
                  </span>
                </span>
                <WriteIcon className="mistakes-mode-chevron" name="chevron" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-queue-title"
        >
          <h2 id="mistakes-queue-title">{t.mistakes.queue}</h2>
          <ul className="mistakes-list" role="list">
            {rows.map(({ item, count, pinyin, meaning }) => (
              <li key={item}>
                <div className="mistakes-entry">
                  <div className="mistakes-reading">
                    <strong lang="zh-Hans">{item}</strong>
                    {pinyin && <span lang="zh-Latn-pinyin">{pinyin}</span>}
                  </div>
                  {meaning && (
                    <span className="mistakes-meta" lang="en">
                      {meaning}
                    </span>
                  )}
                </div>
                <span className="mistakes-count">
                  {t.mistakes.pending(count)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!rows.length && (
        <section className="mistakes-empty">
          <span className="mistakes-icon">
            <WriteIcon name="circle-check" />
          </span>
          <h2>{t.mistakes.empty}</h2>
          <p className="mistakes-meta">{t.mistakes.emptyHint}</p>
        </section>
      )}
    </main>
  );
}
