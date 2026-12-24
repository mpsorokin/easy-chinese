import type { GrammarUnit } from '@/entities/grammar/model/types.ts';
import { drills } from './drills.ts';
import { dayParts, rules } from './reference.ts';
import { near, phrases, words } from './words.ts';
import { writing } from './writing.ts';

export const unit1: GrammarUnit = {
  id: 'unit-1',
  rules,
  dayParts,
  words,
  phrases,
  near,
  drills,
  writing,
};
