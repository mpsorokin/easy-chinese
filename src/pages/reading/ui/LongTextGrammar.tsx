import { use } from 'react';
import { loadStoryGrammar, type ReadingStory } from '@/entities/story/index.ts';
import GrammarTile from '@/pages/reading/ui/GrammarTile.tsx';
import { t } from '@/shared/i18n/index.ts';
import '@/pages/reading/ui/storyGrammar.css';

// The grammar a long text uses: a tile per rule, which leads to its page.
export default function LongTextGrammar({ story }: { story: ReadingStory }) {
  const groups = use(loadStoryGrammar(story.id));
  if (!groups.length) return null;
  const rules = groups.flatMap((group) => group.rules);
  return (
    <section className="story-menu-exercises" aria-labelledby="story-grammar">
      <header>
        <h2 id="story-grammar">{t.readingGrammar(rules.length)}</h2>
        <span>{t.readingGrammarHint}</span>
      </header>
      {groups.map((group) => (
        <section
          key={group.title}
          className="long-text-topic"
          aria-label={group.title}
        >
          <h3>{group.title}</h3>
          <ul className="grammar-tiles" role="list">
            {group.rules.map((rule) => (
              <li key={rule.id}>
                <GrammarTile
                  story={story}
                  rule={rule}
                  number={rules.indexOf(rule) + 1}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
