import type { Progress } from '@/entities/practice/index.ts';
import {
  CharList,
  recentChars,
  SectionHeading,
  Stat,
  weakChars,
  type charStats,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

const LIST_SIZE = 10;

// Characters written and mastered, with the latest and the weakest ones.
export default function CharactersCard({
  progress,
  chars,
}: {
  progress: Progress;
  chars: ReturnType<typeof charStats>;
}) {
  return (
    <section
      className="study-card stats-card stats-characters"
      aria-labelledby="stats-chars"
    >
      <SectionHeading
        id="stats-chars"
        icon="character"
        title={t.stats.characters}
      />
      <dl className="stats-tiles stats-counts">
        <Stat
          icon="pencil"
          label={t.stats.charsWritten}
          value={chars.written}
        />
        <Stat
          icon="star"
          label={t.stats.charsMastered}
          value={chars.mastered}
        />
      </dl>
      <div className="stats-char-groups">
        <div>
          <h3>
            <WriteIcon name="clock" />
            {t.stats.recent}
          </h3>
          <CharList
            chars={recentChars(progress, LIST_SIZE)}
            empty={t.stats.recentEmpty}
          />
        </div>
        <div>
          <h3>
            <WriteIcon name="bolt" />
            {t.stats.weak}
          </h3>
          <CharList
            chars={weakChars(progress, LIST_SIZE)}
            empty={chars.written ? t.stats.weakEmpty : t.stats.recentEmpty}
          />
        </div>
      </div>
    </section>
  );
}
