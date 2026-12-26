import { Fragment, Suspense, use } from 'react';
import { Navigate, useParams } from 'react-router';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  loadStoryGrammar,
  storyGrammarPath,
  storyPath,
  useStoryRoute,
  type GrammarExample,
  type GrammarRule,
  type ReadingStory,
} from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { ReaderToggles } from '@/features/read-aloud/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import GrammarTile from '@/pages/reading/ui/GrammarTile.tsx';
import { t } from '@/shared/i18n/index.ts';
import { appStore, usePersistentState } from '@/shared/lib/index.ts';
import { SpeakButton } from '@/shared/ui/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import '@/pages/reading/ui/reading.css';
import '@/pages/reading/ui/storyGrammar.css';

type OnWord = (entry: HskWord) => void;

const pageStore = appStore<{
  rulePinyinHidden: boolean;
  ruleEnglishHidden: boolean;
}>();
const isHidden = (raw: unknown) => raw === true;

// '/reading/<folder>/<story>/grammar/<rule>': a grammar rule of a long text, with examples.
export default function StoryGrammarPage() {
  const id = useParams().rule ?? '';
  const route = useStoryRoute((story) => storyGrammarPath(story, id));
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  return (
    <Suspense fallback={null}>
      <Rule story={route.story} id={id} />
    </Suspense>
  );
}

function Rule({ story, id }: { story: ReadingStory; id: string }) {
  const rules = use(loadStoryGrammar(story.id)).flatMap(({ rules }) => rules);
  const index = rules.findIndex((rule) => rule.id === id);
  const word = useWordDialog();
  const rule = rules[index];
  if (!rule) return <Navigate to={storyPath(story)} replace />;
  const previous = rules[index - 1];
  const next = rules[index + 1];

  return (
    <main className="app page-frame story-menu">
      <PageToolbar back={{ to: storyPath(story), children: story.titleEn }} />
      <article className="story-rule">
        <header>
          <p>{t.readingGrammarRule(index + 1, rules.length)}</p>
          <h1>
            <span lang="zh-Hans">{rule.zh}</span> {rule.title}
          </h1>
        </header>
        <p className="story-rule-pattern">
          <Mixed text={rule.pattern} />
        </p>
        {rule.text.map((text) => (
          <p key={text}>
            <Mixed text={text} />
          </p>
        ))}
        <Examples examples={rule.examples} onWord={word.open} />
      </article>
      <nav className="grammar-tiles" aria-label={t.grammar.title}>
        {previous && (
          <GrammarTile
            story={story}
            rule={previous}
            number={index}
            label={t.readingGrammarPrevious}
          />
        )}
        {next && (
          <GrammarTile
            story={story}
            rule={next}
            number={index + 2}
            label={t.readingGrammarNext}
          />
        )}
      </nav>
      <WordDialog {...word.dialog} />
    </main>
  );
}

// The sentences of a rule under the switches for their pinyin and English, which stay as they
// were left on the next rule.
function Examples({
  examples,
  onWord,
}: {
  examples: GrammarRule['examples'];
  onWord: OnWord;
}) {
  const [noPinyin, setNoPinyin] = usePersistentState(
    pageStore,
    'rulePinyinHidden',
    isHidden,
  );
  const [noEnglish, setNoEnglish] = usePersistentState(
    pageStore,
    'ruleEnglishHidden',
    isHidden,
  );
  return (
    <section aria-labelledby="story-rule-examples">
      <header>
        <h2 id="story-rule-examples">{t.readingGrammarExamples}</h2>
        <ReaderToggles
          pinyin={!noPinyin}
          english={!noEnglish}
          onPinyin={() => setNoPinyin(!noPinyin)}
          onEnglish={() => setNoEnglish(!noEnglish)}
        />
      </header>
      <ul role="list">
        {examples.map((example) => (
          <li key={example.zh}>
            <div>
              <p
                className={'rule-example' + (noPinyin ? '' : ' with-pinyin')}
                lang="zh-Hans"
              >
                <Sentence
                  example={example}
                  pinyin={!noPinyin}
                  onWord={onWord}
                />
              </p>
              {!noEnglish && <p className="rule-example-en">{example.en}</p>}
            </div>
            <SpeakButton
              className="story-line-play"
              text={example.zh}
              label={t.flashcards.listenSentence(example.zh)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

// English with Chinese in it, which gets the Chinese font.
function Mixed({ text }: { text: string }) {
  return text.split(/([\p{Script=Han}…]+)/u).map((piece, i) =>
    i % 2 ? (
      <span key={i} lang="zh-Hans">
        {piece}
      </span>
    ) : (
      piece
    ),
  );
}

// A sentence whose words open their cards, with what the rule is about in colour.
function Sentence({
  example,
  pinyin,
  onWord,
}: {
  example: GrammarExample;
  pinyin: boolean;
  onWord: OnWord;
}) {
  return example.words.map(({ w, chars, end }, i) => {
    const entry = vocabularyEntry(w);
    const text = chars.map(({ ch, py, marked }, k) => {
      const hanzi = marked ? <mark>{ch}</mark> : ch;
      return pinyin ? (
        <ruby key={k}>
          {hanzi}
          <rt lang="zh-Latn-pinyin">{py}</rt>
        </ruby>
      ) : (
        <Fragment key={k}>{hanzi}</Fragment>
      );
    });
    return (
      // The line breaks between words only (Chromium needs the <wbr> for it).
      <Fragment key={i}>
        {i > 0 && <wbr />}
        <span className="rule-example-word">
          {entry ? (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onWord(entry)}
            >
              {text}
            </button>
          ) : (
            text
          )}
          {end}
        </span>
      </Fragment>
    );
  });
}
