import {
  FIVE_STAR_MISTAKES,
  FOUR_STAR_SHARE,
  PASS_STARS,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import '@/widgets/medals/ui/medals.css';

// How stars and medals are earned, folded under its heading.
export default function MedalRules() {
  return (
    <details className="medal-rules">
      <summary>{t.medals.rulesTitle}</summary>
      <ul>
        {t.medals
          .rules(
            FIVE_STAR_MISTAKES,
            Math.round(FOUR_STAR_SHARE * 100),
            PASS_STARS,
          )
          .map(({ term, text }) => (
            <li key={term}>
              <b>{term}</b> {text}
            </li>
          ))}
      </ul>
    </details>
  );
}
