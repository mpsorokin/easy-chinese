import { useState } from 'react';
import { Link } from 'react-router';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { useWordStatuses, vocabulary } from '@/entities/vocabulary/index.ts';
import { SyncPanel, useAccount } from '@/features/account/index.ts';
import { reviewItems, useClassJourney } from '@/features/journey/index.ts';
import { ProgressBackup } from '@/features/progress-backup/index.ts';
import { Appearance, PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  APP_VERSION,
  journeyReviewPath,
  statsPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatMonth } from '@/shared/lib/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import {
  charStats,
  practiceAccuracy,
  wordStats,
} from '@/widgets/stats/index.ts';
import { leave } from '@/pages/user/account/model/leave.ts';
import PracticeReminders from '@/pages/user/account/ui/PracticeReminders.tsx';
import StorageUsage from '@/pages/user/account/ui/StorageUsage.tsx';
import '@/pages/user/account/ui/account.css';

const hsk1Chars = HSK1_LEVEL.chars.map(({ c }) => c);

// The user's page: the signed-in account (a guest in a build without accounts), and the learner's own progress in
// short (the statistics page has the rest).
export default function AccountPage() {
  const account = useAccount();
  const [leaving, setLeaving] = useState(false);
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const { regions } = useClassJourney(progress);
  // One "now" per visit, as on the statistics page.
  const [now] = useState(() => Date.now());

  // The same items the review asks about, so its link always leads to a question.
  const due = reviewItems(progress, now).length;
  const hsk1 = wordStats(progress, statuses, HSK1_LEVEL.words);
  const accuracy = practiceAccuracy(progress);
  const medals = (medal: 'gold' | 'platinum') =>
    regions.filter((region) => region.medal === medal).length;

  const learning = [
    {
      icon: 'book',
      label: t.account.words,
      value: wordStats(progress, statuses, vocabulary).known,
    },
    {
      icon: 'brush',
      label: t.account.characters,
      value: charStats(progress, hsk1Chars).written,
    },
    {
      icon: 'calendar',
      label: t.account.activeDays,
      value: Object.keys(progress.history ?? {}).length,
    },
    {
      icon: 'target',
      label: t.account.accuracy,
      value: accuracy === undefined ? '–' : `${Math.round(100 * accuracy)}%`,
    },
  ] as const;

  const details = account && [
    { icon: 'mail' as const, label: t.account.email, value: account.email },
    ...(account.createdAt
      ? [
          {
            icon: 'calendar' as const,
            label: t.account.memberSince,
            value: formatMonth(account.createdAt),
          },
        ]
      : []),
  ];

  const logOut = async () => {
    setLeaving(true);
    await leave();
    setLeaving(false);
  };

  return (
    <main className="app page-frame account-page">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
      <h1>{t.account.title}</h1>

      <section
        className="account-panel account-profile"
        aria-labelledby="account-name"
      >
        <span className="account-seal" lang="zh-Hans" aria-hidden="true">
          学
        </span>
        <div>
          {/* Accounts have no names yet: the part of the email before the @. */}
          <h2 id="account-name">
            {account ? account.email.split('@')[0] : t.account.guest}
          </h2>
          <p>{t.account.onDevice}</p>
          <ul className="account-tags" role="list">
            <li>
              <WriteIcon name="graduation-cap" />
              {t.account.learner(HSK1_LEVEL.id)}
            </li>
          </ul>
        </div>
      </section>

      <section
        className="account-panel account-review"
        aria-labelledby="account-review"
      >
        <WriteIcon name={due ? 'restart' : 'circle-check'} />
        <div>
          <h2 id="account-review">{t.account.review}</h2>
          <p>{due ? t.account.reviewDue(due) : t.account.reviewDone}</p>
        </div>
        {due > 0 && (
          <Link className="accent-pill" to={journeyReviewPath(HSK1_LEVEL.id)}>
            {t.account.reviewStart}
          </Link>
        )}
      </section>

      <section className="account-panel" aria-labelledby="account-learning">
        <div className="account-heading">
          <h2 id="account-learning">{t.account.learning}</h2>
          <Link to={statsPath}>
            {t.account.allStats} <WriteIcon name="chevron" />
          </Link>
        </div>
        <dl className="account-tiles">
          {learning.map(({ icon, label, value }) => (
            <div key={label}>
              <dt>
                <WriteIcon name={icon} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="account-goal">
          <span>{t.account.hskWords(HSK1_LEVEL.id)}</span>
          <span>{t.account.outOf(hsk1.known, hsk1.total)}</span>
          <Meter value={hsk1.known} max={hsk1.total} />
        </div>
      </section>

      <section className="account-panel" aria-labelledby="account-medals">
        <div className="account-heading">
          <h2 id="account-medals">{t.account.medals}</h2>
          <span>{t.account.medalsHint}</span>
        </div>
        <dl className="account-medals">
          {(['gold', 'platinum'] as const).map((medal) => (
            <div key={medal} data-medal={medal}>
              <dt>
                <WriteIcon name="medal" />
                {t.medals[medal]}
              </dt>
              <dd>{medals(medal)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {details && (
        <section className="account-panel" aria-labelledby="account-details">
          <div className="account-heading">
            <h2 id="account-details">{t.account.details}</h2>
          </div>
          <dl className="account-details">
            {details.map(({ icon, label, value }) => (
              <div key={label}>
                <dt>
                  <WriteIcon name={icon} />
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            className="account-logout"
            disabled={leaving}
            onClick={() => void logOut()}
          >
            {leaving ? t.account.loggingOut : t.account.logOut}
          </button>
        </section>
      )}

      <div className="account-panel account-preferences">
        <Appearance />
        <ProgressBackup />
      </div>

      <StorageUsage />

      {account && (
        <section className="account-panel" aria-labelledby="account-sync">
          <div className="account-heading">
            <h2 id="account-sync">{t.sync.title}</h2>
          </div>
          <SyncPanel account={account.id} />
        </section>
      )}

      <PracticeReminders />

      <p className="account-version">{t.appVersion(APP_VERSION)}</p>
    </main>
  );
}
