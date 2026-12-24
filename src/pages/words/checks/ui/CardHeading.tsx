import { WriteIcon, type IconName } from '@/shared/ui/index.ts';

// The title of a card with its icon, and a note on the right.
export default function CardHeading({
  id,
  icon,
  title,
  note,
}: {
  id: string;
  icon: IconName;
  title: string;
  note?: string;
}) {
  return (
    <header className="checks-heading">
      <h2 id={id}>
        <WriteIcon name={icon} />
        {title}
      </h2>
      {note && <p>{note}</p>}
    </header>
  );
}
