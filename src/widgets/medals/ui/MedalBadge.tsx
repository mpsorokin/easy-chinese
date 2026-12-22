import type { Medal } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/widgets/medals/ui/medals.css';

export default function MedalBadge({ medal }: { medal: Medal }) {
  return (
    <span className="medal-badge" data-medal={medal}>
      <WriteIcon name="medal" />
      {t.medals[medal]}
    </span>
  );
}
