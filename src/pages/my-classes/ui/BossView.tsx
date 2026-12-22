import { Link } from 'react-router';
import pavilion from '@/shared/art/home/pavilion.webp';
import type { MedalProgress } from '@/entities/practice/index.ts';
import { BOSS_STARS, type ClassBoss } from '@/features/journey/index.ts';
import { classPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { LessonProgress } from '@/widgets/medals/index.ts';
import ClassExercises from '@/pages/my-classes/ui/ClassExercises.tsx';

const about = ({ gates }: ClassBoss) =>
  t.boss.about(gates.map(({ lesson }) => lesson));

export function BossCover({ boss }: { boss: ClassBoss }) {
  return (
    <span className="boss-cover" data-locked={boss.locked || undefined}>
      <img
        className="class-cover"
        src={pavilion}
        alt=""
        loading="lazy"
        decoding="async"
      />
      {boss.locked && <WriteIcon name="lock" />}
    </span>
  );
}

// Its place in the class list, after its two lessons. A locked one leads to its page too,
// which says what is left to do.
export function BossCard({
  boss,
  progress,
}: {
  boss: ClassBoss;
  progress: MedalProgress;
}) {
  const id = `class-${boss.id}`;
  return (
    <Link
      className="class-card boss-card"
      to={classPath(boss.id)}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-about ${id}-status`}
    >
      <div className="class-card-scene">
        <BossCover boss={boss} />
      </div>
      <div className="class-card-heading">
        <h2 id={`${id}-title`}>{boss.name}</h2>
      </div>
      <div className="class-card-summary">
        <p id={`${id}-about`}>{about(boss)}</p>
      </div>
      <div className="boss-status" id={`${id}-status`}>
        {boss.locked ? (
          <>
            <b>{t.boss.locked}</b>
            {boss.gates.map(({ lesson, passed, total }) => (
              <span key={lesson}>{t.boss.gate(lesson, passed, total)}</span>
            ))}
          </>
        ) : boss.words.length ? (
          <LessonProgress progress={progress} />
        ) : (
          t.boss.empty
        )}
      </div>
      <span className="class-card-arrow">
        <WriteIcon name="chevron" />
      </span>
    </Link>
  );
}

// '/my-classes/boss-<n>': what opens the boss, or its exercises once it is open.
export default function BossView({ boss }: { boss: ClassBoss }) {
  return (
    <>
      <header className="classes-banner class-intro">
        <div className="class-intro-title">
          <div>
            <h1>{boss.name}</h1>
            <p>{about(boss)}</p>
          </div>
          <BossCover boss={boss} />
        </div>
      </header>
      {boss.locked ? (
        <section className="class-section boss-gates">
          <h2>
            <WriteIcon name="lock" />
            {t.boss.locked}
          </h2>
          <p>{t.boss.rule(BOSS_STARS)}</p>
          <ul role="list">
            {boss.gates.map(({ lesson, passed, total }) => (
              <li key={lesson}>
                <Link to={classPath(lesson)}>
                  <span>{t.boss.gate(lesson, passed, total)}</span>
                  <WriteIcon
                    name={passed === total ? 'circle-check' : 'chevron'}
                  />
                </Link>
                <Meter value={passed} max={total} />
              </li>
            ))}
          </ul>
        </section>
      ) : boss.words.length ? (
        <ClassExercises unit={boss} />
      ) : (
        <section className="class-section">
          <p>{t.boss.empty}</p>
        </section>
      )}
    </>
  );
}
