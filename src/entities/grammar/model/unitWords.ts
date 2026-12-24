// How a unit lists its words. Each stands out in its examples as the part of the sentence the
// unit is about: a time in Unit 1, a place in Unit 2, how often in Unit 3.
import type {
  Example,
  Role,
  UnitWord,
} from '@/entities/grammar/model/types.ts';

export const unitWords = (role: Role) => {
  const word =
    (core: boolean) =>
    (w: string, en: string, examples: readonly Example[]): UnitWord => ({
      w,
      en,
      core,
      examples: examples.map((example) => ({
        zh: example.zh
          .split(' ')
          .map((token) => (token === w ? `${w}/${role}` : token))
          .join(' '),
        en: example.en,
      })),
    });
  return { core: word(true), extra: word(false) };
};
