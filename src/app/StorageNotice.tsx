import { useStorageSaved } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';

// Shown while the browser refuses to save progress, so a learner is not surprised to find
// it gone after closing the page.
export default function StorageNotice() {
  const saved = useStorageSaved();
  if (saved) return null;
  return (
    <p className="storage-notice status err" role="alert">
      {t.storageNotSaved}
    </p>
  );
}
