import { Link } from 'react-router';
import type { Activity, Progress } from '@/entities/practice/index.ts';
import { activityNamer } from '@/pages/stats/model/activityLog.ts';
import {
  skillPractice,
  skillStats,
  weakestSkill,
} from '@/pages/stats/model/skills.ts';
import { SectionHeading } from '@/pages/stats/ui/StatsParts.tsx';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';

// The accuracy of each skill over the chosen period, and an exercise for the weakest one.
export default function SkillsCard({
  progress,
  activities,
  period,
}: {
  progress: Progress;
  activities: readonly Activity[]; // the latest first
  period: string; // as the page names it
}) {
  const stats = skillStats(activities);
  if (!stats.length) return null;
  const weakest = weakestSkill(stats);
  const practice = weakest && skillPractice(activities, weakest, progress);
  const name = practice && activityNamer(progress)(practice.activity);
  return (
    <section
      className="study-card stats-card stats-skills"
      aria-labelledby="stats-skills"
    >
      <SectionHeading id="stats-skills" icon="target" title={t.stats.skills}>
        <span className="stats-note">{period}</span>
      </SectionHeading>
      <ul role="list">
        {stats.map(({ skill, right, total, accuracy }) => (
          <li key={skill}>
            <b>{t.stats.skillNames[skill]}</b>
            {skill === weakest && (
              <span className="stats-badge">{t.stats.weakest}</span>
            )}
            <span className="stats-skill-value">
              {accuracy === undefined ? (
                t.stats.fewAnswers
              ) : (
                <strong>
                  {t.stats.accuracyValue(Math.round(100 * accuracy))}
                </strong>
              )}
              <small>{t.stats.right(right, total)}</small>
            </span>
            {accuracy !== undefined && <Meter value={right} max={total} />}
          </li>
        ))}
      </ul>
      {weakest && practice && name && (
        <div className="stats-skill-practice">
          <Link className="stats-pill" to={practice.to}>
            {t.stats.practiseSkill[weakest]}
            <WriteIcon name="arrow" />
          </Link>
          <p className="stats-note">
            {name.title} · {name.place}
          </p>
        </div>
      )}
    </section>
  );
}
