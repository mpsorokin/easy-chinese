import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { sampleAccount as account } from '@/pages/user/account/model/sampleAccount.ts';
import '@/pages/user/account/ui/account.css';

const learning = [
  {
    icon: 'flame',
    tone: 'rose',
    label: t.account.streak,
    value: t.account.streakValue(account.streak),
  },
  {
    icon: 'star',
    tone: 'violet',
    label: t.account.xp,
    value: account.xp.toLocaleString('en-US'),
  },
  {
    icon: 'book',
    tone: 'jade',
    label: t.account.words,
    value: account.words,
  },
  {
    icon: 'brush',
    tone: 'gold',
    label: t.account.characters,
    value: account.characters,
  },
] as const;

const details = [
  { icon: 'user', label: t.account.name, value: account.name },
  { icon: 'mail', label: t.account.email, value: account.email },
  {
    icon: 'calendar',
    label: t.account.memberSince,
    value: account.memberSince,
  },
  {
    icon: 'target',
    label: t.account.dailyGoal,
    value: t.account.dailyGoalValue(account.dailyGoal),
  },
] as const;

// The signed-in user's page. Everything on it is sample data for now.
export default function AccountPage() {
  return (
    <main className="app page-frame study-page account-page">
      <StudyPageHeader
        title={t.account.title}
        description={t.account.description}
        icon="user"
        iconStrokeWidth={2.3}
      />

      <section
        className="study-card account-profile"
        aria-labelledby="account-name"
      >
        <span className="account-seal" lang="zh-Hans" aria-hidden="true">
          {account.seal}
        </span>
        <div>
          <h2 id="account-name">{account.name}</h2>
          <p>
            <span lang="zh-Hans">{account.chineseName}</span> ·{' '}
            <span lang="zh-Latn">{account.pinyin}</span>
          </p>
          <ul className="account-tags" role="list">
            <li>
              <WriteIcon name="graduation-cap" />
              {t.account.learner(account.level)}
            </li>
            <li>
              <WriteIcon name="info" />
              {t.account.sample}
            </li>
          </ul>
        </div>
      </section>

      <section
        className="study-card account-section"
        aria-labelledby="account-learning"
      >
        <h2 id="account-learning">{t.account.learning}</h2>
        <dl className="account-tiles">
          {learning.map(({ icon, tone, label, value }) => (
            <div key={label} data-tone={tone}>
              <dt>
                <WriteIcon name={icon} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        className="study-card account-section"
        aria-labelledby="account-details"
      >
        <h2 id="account-details">{t.account.details}</h2>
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
      </section>
    </main>
  );
}
