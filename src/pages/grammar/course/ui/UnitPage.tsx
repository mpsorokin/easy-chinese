import { Link, Navigate, useParams } from 'react-router';
import {
  OPEN_SESSIONS,
  sessionHint,
  sessionTitle,
  submissionSlug,
  unitCard,
  weakRules,
  type SessionId,
  type UnitId,
} from '@/entities/grammar/index.ts';
import { useSessions } from '@/entities/practice/index.ts';
import {
  isRoundOpen,
  nextStep,
  openRound,
  statusOf,
  UNIT_BOSS_STARS,
  UNIT_WORDS_STARS,
  useGrammarUnit,
  type UnitProgress,
  type UnitRound,
} from '@/features/grammar-practice/index.ts';
import habitsArt from '@/shared/art/lesson/level/activities.webp';
import clockArt from '@/shared/art/lesson/level/alarm-clock.webp';
import whereArt from '@/shared/art/lesson/level/where.webp';
import {
  grammarMistakesPath,
  grammarPath,
  grammarReferencePath,
  grammarSessionPath,
  grammarWordsPath,
  grammarWritingPath,
  vocabularyPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import { PrintResultsButton } from '@/widgets/class-results/index.ts';
import {
  ExerciseGrid,
  MistakesLink,
  type ExerciseTile,
} from '@/widgets/exercise-grid/index.ts';
import { savedGrammarRounds } from '@/widgets/journey/index.ts';
import { LessonProgress, MedalRules } from '@/widgets/medals/index.ts';
import {
  GrammarLayout,
  SubmissionStatus,
} from '@/widgets/grammar-layout/index.ts';
import '@/pages/grammar/course/ui/course.css';

const g = t.grammar;

// What a unit looks like: its picture and the icon of its words.
type Look = { art: string; width: number; height: number; words: IconName };
const TIME: Look = {
  art: clockArt,
  width: 272,
  height: 272,
  words: 'calendar',
};
const LOOKS: Partial<Record<UnitId, Look>> = {
  'unit-2': { art: whereArt, width: 440, height: 260, words: 'home' },
  'unit-3': { art: habitsArt, width: 440, height: 249, words: 'chart' },
};
const lookOf = (unit: UnitId) => LOOKS[unit] ?? TIME;

const ICONS: Record<Exclude<SessionId, 'words'>, IconName> = {
  phrases: 'layers',
  partners: 'copy',
  clock: 'clock',
  spot: 'eye',
  swap: 'restart',
  order: 'target',
  grow: 'sparkles',
  change: 'check',
  translate: 'book',
  micro: 'pencil',
  mixed: 'star',
  boss: 'trophy',
};

const iconOf = (unit: UnitId, session: SessionId) =>
  session === 'words' ? lookOf(unit).words : ICONS[session];

const roundTitle = (unit: UnitId, { session, part, parts }: UnitRound) =>
  g.session(sessionTitle(unit, session), part, parts);

const roundPath = (unit: string, { session, part, parts }: UnitRound) =>
  grammarSessionPath(unit, session, parts > 1 ? part : undefined);

function tileOf(unit: UnitId, round: UnitRound): ExerciseTile {
  const title = roundTitle(unit, round);
  return {
    key: round.key,
    to: roundPath(unit, round),
    title,
    icon: iconOf(unit, round.session),
    score: round.stars ?? 0,
    hint:
      round.session === 'words' || round.session === 'phrases'
        ? g.partHints[round.session][round.part - 1]
        : sessionHint(unit, round.session),
    label: title,
  };
}

function Gate({
  done,
  children,
}: {
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className={done ? 'done' : undefined}>
      <WriteIcon name={done ? 'circle-check' : 'lock'} />
      <span>{children}</span>
    </li>
  );
}

function Gates({ state: { unit, gates } }: { state: UnitProgress }) {
  return (
    <div className="grammar-gates">
      <p>{g.locked}</p>
      <ul role="list">
        <Gate done={gates.known >= gates.knownNeeded}>
          {g.gateKnown(gates.known, gates.knownNeeded)}{' '}
          {gates.known < gates.knownNeeded && (
            <Link to={vocabularyPath}>{g.openVocabulary}</Link>
          )}
        </Gate>
        <Gate done={gates.words}>
          {g.gateWords(UNIT_WORDS_STARS, sessionTitle(unit.id, 'words'))}
        </Gate>
      </ul>
    </div>
  );
}

function Row({
  to,
  icon,
  title,
  hint,
  children,
}: {
  to?: string;
  icon: IconName;
  title: string;
  hint: React.ReactNode;
  children?: React.ReactNode;
}) {
  const content = (
    <>
      <span className="grammar-row-icon">
        <WriteIcon name={icon} />
      </span>
      <span className="grammar-row-text">
        <b>{title}</b>
        <span className="grammar-muted">{hint}</span>
      </span>
      {children}
      <WriteIcon name={to ? 'chevron' : 'lock'} />
    </>
  );
  return to ? (
    <Link className="grammar-row" to={to}>
      {content}
    </Link>
  ) : (
    <div className="grammar-row grammar-row-locked">{content}</div>
  );
}

// The round of the unit left last, as Home offers it, or else the next step.
function Continue({ state }: { state: UnitProgress }) {
  const { id } = state.unit;
  const left = savedGrammarRounds(useSessions())
    .filter(({ unit }) => unit === id)
    .map(({ session, part }) => openRound(state, session, part))
    .find((round) => round !== undefined);
  if (left)
    return (
      <Link className="accent-pill" to={roundPath(id, left)}>
        {g.resume}: {roundTitle(id, left)}
        <WriteIcon name="arrow" />
      </Link>
    );
  const step = nextStep(state);
  if (!step)
    return state.open ? (
      <p className="grammar-done">
        <WriteIcon name="circle-check" />
        <span>
          <b>{g.allDone}</b> {g.allDoneHint}
        </span>
      </p>
    ) : null;
  const started = state.rounds.some(({ stars }) => stars !== undefined);
  const [to, name] =
    step.kind === 'round'
      ? [roundPath(id, step.round), roundTitle(id, step.round)]
      : step.kind === 'writing'
        ? [grammarWritingPath(id), g.writing]
        : [
            grammarWritingPath(id, submissionSlug(step.submission.id)),
            step.kind === 'assess' ? g.assess : g.rewrite,
          ];
  return (
    <Link className="accent-pill" to={to}>
      {started ? g.continue : g.start}: {name}
      <WriteIcon name="arrow" />
    </Link>
  );
}

// '/grammar/<unit>': everything a unit has, in the order it is done.
export default function UnitPage() {
  const state = useGrammarUnit(useParams().unit);
  const card = unitCard(state?.unit.id);
  if (!state || !card) return <Navigate to={grammarPath} replace />;
  const { unit, rounds, boss, bossGates, bossOpen, mistakes, medal } = state;
  const { id, words, phrases, writing } = unit;
  const { art, width, height } = lookOf(id);
  const learn = rounds.filter(({ session }) => OPEN_SESSIONS.includes(session));
  const drills = rounds.filter((round) => !learn.includes(round));
  const weak = weakRules(unit, mistakes).slice(0, 3);
  const [latest] = state.submissions;

  return (
    <GrammarLayout back={{ to: grammarPath, children: g.title }}>
      <header className="grammar-banner grammar-banner-unit">
        <div>
          <span className="grammar-kicker">
            {g.unitN(card.n)} · <span lang="zh-Hans">{card.zh}</span>
          </span>
          <h1>{card.title}</h1>
          <p>{card.about}</p>
          <LessonProgress progress={medal} />
          <Continue state={state} />
        </div>
        <img src={art} alt="" width={width} height={height} decoding="async" />
      </header>
      <PrintResultsButton
        key={id}
        id={id}
        name={g.unitN(card.n)}
        about={card.title}
      />

      <section className="grammar-section" aria-labelledby="unit-learn">
        <h2 id="unit-learn">{g.alwaysOpen}</h2>
        <Row
          to={grammarReferencePath(id)}
          icon="info"
          title={g.reference}
          hint={g.referenceHint}
        />
        <Row
          to={grammarWordsPath(id)}
          icon="book"
          title={g.words}
          hint={g.wordsHint(words.length, phrases.length)}
        />
        <ExerciseGrid
          columns={6}
          tiles={learn.map((round) => tileOf(id, round))}
        />
      </section>

      <section className="grammar-section" aria-labelledby="unit-practice">
        <h2 id="unit-practice">{g.practice}</h2>
        {state.open ? (
          <ExerciseGrid
            columns={6}
            tiles={drills.map((round) => tileOf(id, round))}
          />
        ) : (
          <>
            <Gates state={state} />
            <ul className="grammar-locked-rounds" role="list">
              {drills.map((round) => (
                <li key={round.key}>
                  <WriteIcon name={iconOf(id, round.session)} />
                  {roundTitle(id, round)}
                </li>
              ))}
            </ul>
          </>
        )}
        {mistakes.length > 0 && (
          <MistakesLink to={grammarMistakesPath(id)} count={mistakes.length} />
        )}
        {weak.length > 0 && (
          <p className="grammar-weak">
            <span>{g.weakRules}:</span>
            {weak.map(({ rule }) => (
              <Link key={rule.id} to={grammarReferencePath(id, rule.id)}>
                {rule.title}
              </Link>
            ))}
          </p>
        )}
      </section>

      <section className="grammar-section" aria-labelledby="unit-apply">
        <h2 id="unit-apply">{g.apply}</h2>
        <Row
          to={state.open || latest ? grammarWritingPath(id) : undefined}
          icon="pencil"
          title={`${g.writing}: ${writing.title}`}
          hint={g.writingHint(writing.minSentences)}
        >
          {latest && <SubmissionStatus submission={latest} />}
        </Row>
        {latest && statusOf(latest) === 'pending' && (
          <Link
            className="grammar-inline-link"
            to={grammarWritingPath(id, submissionSlug(latest.id))}
          >
            {g.assess} <WriteIcon name="arrow" />
          </Link>
        )}
        {bossOpen ? (
          <ExerciseGrid columns={6} tiles={[tileOf(id, boss)]} />
        ) : (
          <Row
            icon="trophy"
            title={g.sessions.boss.title}
            hint={
              <>
                {g.bossRule(UNIT_BOSS_STARS)}.{' '}
                {isRoundOpen(state, 'spot') && (
                  <strong>
                    {g.bossRounds(bossGates.passed, bossGates.total)} ·{' '}
                    {g.bossText(bossGates.written)}
                  </strong>
                )}
              </>
            }
          />
        )}
      </section>
      <MedalRules />
    </GrammarLayout>
  );
}
