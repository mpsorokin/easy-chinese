import type { GrammarUnit } from '@/entities/grammar/model/types.ts';
import { drills } from './drills.ts';
import { rules } from './reference.ts';
import { near, phrases, words } from './words.ts';
import { writing } from './writing.ts';

export const unit3: GrammarUnit = {
  id: 'unit-3',
  rules,
  words,
  phrases,
  near,
  drills,
  writing,
};
