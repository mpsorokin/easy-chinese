// The grammar of a long text: a chunk of its own, like its lines, loaded by the page of the text.
import type {
  GrammarExample,
  StoryGrammar,
  StoryGrammarSource,
} from '@/entities/story/model/storyTypes.ts';
import { loadOnce } from '@/shared/lib/index.ts';

const files = import.meta.glob<readonly StoryGrammarSource[]>(
  '../data/*.grammar.ts',
  { import: 'grammar' },
);

const HAN = /\p{Script=Han}/u;

// "你 听[懂] 了 吗？|nǐ tīng dǒng le ma|Did you understand?"
export function parseGrammarExample(line: string): GrammarExample {
  const [source = '', py = '', en = ''] = line.split('|');
  const syllables = py.split(' ');
  let next = 0;
  let marked = false;
  const words = source.split(' ').map((token) => {
    const chars: { ch: string; py: string; marked: boolean }[] = [];
    let end = '';
    for (const ch of token) {
      if (ch === '[' || ch === ']') marked = ch === '[';
      else if (HAN.test(ch))
        chars.push({ ch, py: syllables[next++] ?? '', marked });
      else end += ch;
    }
    return { w: chars.map(({ ch }) => ch).join(''), chars, end };
  });
  return { zh: words.map(({ w, end }) => w + end).join(''), en, words };
}

// Nothing for a text without grammar. The same promise each time, for React's use().
export const loadStoryGrammar = loadOnce(
  async (id: string): Promise<readonly StoryGrammar[]> => {
    const groups = (await files[`../data/${id}.grammar.ts`]?.()) ?? [];
    return groups.map((group) => ({
      ...group,
      rules: group.rules.map((rule) => ({
        ...rule,
        examples: rule.examples.trim().split('\n').map(parseGrammarExample),
      })),
    }));
  },
);
