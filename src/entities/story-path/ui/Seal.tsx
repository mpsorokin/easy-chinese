import { t } from '@/shared/i18n/index.ts';
import '@/entities/story-path/ui/seal.css';

// The award of a chapter: a red stamp with its character, or its empty place.
export default function Seal({
  char,
  earned,
  size = 'small',
  fresh = false,
}: {
  char: string;
  earned: boolean;
  size?: 'small' | 'large';
  fresh?: boolean; // just received: it is stamped before the eyes
}) {
  return (
    <span
      className={
        `path-seal path-seal-${size}` +
        (earned ? ' earned' : '') +
        (fresh ? ' fresh' : '')
      }
      role="img"
      aria-label={`${t.storyPath.sealName(char)}: ${
        earned ? t.storyPath.states.sealed : t.storyPath.sealMissing
      }`}
    >
      <span lang="zh-Hans" aria-hidden>
        {char}
      </span>
    </span>
  );
}
