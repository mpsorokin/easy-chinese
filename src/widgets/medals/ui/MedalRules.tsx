import {
  FIVE_STAR_MISTAKES,
  FOUR_STAR_SHARE,
  PASS_STARS,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { ActionSheet, WriteIcon, type IconName } from '@/shared/ui/index.ts';
import '@/widgets/medals/ui/medals.css';

function Rule({
  icon,
  label,
  text,
}: {
  icon: IconName;
  label: string;
  text: string;
}) {
  return (
    <li>
      <span>
        <WriteIcon name={icon} />
      </span>
      <div>
        <strong>{label}</strong>
        <p>{text}</p>
      </div>
    </li>
  );
}

export default function MedalRules({ writing = true }: { writing?: boolean }) {
  const { medals } = t;
  return (
    <ActionSheet
      title={medals.rulesTitle}
      icon="medal"
      doneLabel={medals.gotIt}
    >
      <ul className="medal-rules" role="list">
        <Rule
          icon="star"
          label={medals.five}
          text={medals.fiveRule(FIVE_STAR_MISTAKES)}
        />
        <Rule
          icon="star"
          label={medals.four}
          text={medals.fourRule(Math.round(FOUR_STAR_SHARE * 100))}
        />
        <Rule
          icon="medal"
          label={medals.gold}
          text={medals.goldRule(PASS_STARS, writing)}
        />
        {writing && (
          <Rule
            icon="trophy"
            label={medals.platinum}
            text={medals.platinumRule(PASS_STARS)}
          />
        )}
      </ul>
    </ActionSheet>
  );
}
