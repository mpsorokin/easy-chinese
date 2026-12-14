import type { LevelData } from '@/entities/hanzi/index.ts';
import pavilion from '@/shared/art/home/pavilion.webp';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';

export default function LevelSummary({
  level,
  done,
}: {
  level: LevelData;
  done: number;
}) {
  return (
    <div className="level-summary">
      <div>
        <b>{t.levelTitle(level.id)}</b>
        <span>{t.levelMeta(level.chars.length, level.words.length)}</span>
        <span>{t.topicsDone(done, level.lessons.length)}</span>
        <Meter value={done} max={level.lessons.length} />
      </div>
      <img src={pavilion} alt="" width={350} height={350} decoding="async" />
    </div>
  );
}
