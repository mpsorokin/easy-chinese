import { t } from '@/shared/i18n/index.ts';
import '@/features/read-aloud/ui/readAloud.css';

// Separate switches for the pinyin and the English of a text.
export default function ReaderToggles({
  pinyin,
  english,
  onPinyin,
  onEnglish,
}: {
  pinyin: boolean;
  english: boolean;
  onPinyin: () => void;
  onEnglish: () => void;
}) {
  return (
    <div className="story-toggles">
      <button type="button" aria-pressed={pinyin} onClick={onPinyin}>
        {t.readingPinyin}
      </button>
      <button type="button" aria-pressed={english} onClick={onEnglish}>
        {t.readingEnglish}
      </button>
    </div>
  );
}
