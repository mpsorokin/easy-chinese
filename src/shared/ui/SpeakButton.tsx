import { t } from '@/shared/i18n/index.ts';
import { canSpeak, speakChinese } from '@/shared/lib/index.ts';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';

// A round play button that reads `text` aloud; nothing where the browser has no speech.
// Its look comes from the page, through `className`.
export default function SpeakButton({
  text,
  label = t.listenCharacter(text),
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  if (!canSpeak()) return null;
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      onClick={() => speakChinese(text)}
    >
      <WriteIcon name="volume" strokeWidth={1.7} />
    </button>
  );
}
