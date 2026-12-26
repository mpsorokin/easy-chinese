import { Link } from 'react-router';
import {
  storyGrammarPath,
  type GrammarRule,
  type ReadingStory,
} from '@/entities/story/index.ts';
import { pad } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// Leads to the page of a grammar rule: its number, words and title. `label` says where it is
// from the rule being read.
export default function GrammarTile({
  story,
  rule,
  number,
  label,
}: {
  story: ReadingStory;
  rule: GrammarRule;
  number: number;
  label?: string;
}) {
  return (
    <Link className="grammar-tile" to={storyGrammarPath(story, rule.id)}>
      <span className="grammar-tile-number">{pad(number)}</span>
      <span className="grammar-tile-copy">
        {label && <small>{label}</small>}
        <b lang="zh-Hans">{rule.zh}</b>
        <span>{rule.title}</span>
      </span>
      <WriteIcon name="chevron" />
    </Link>
  );
}
