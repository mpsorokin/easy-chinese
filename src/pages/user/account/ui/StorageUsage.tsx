import {
  STORAGE_LIMIT,
  useStorageUsed,
} from '@/pages/user/account/model/storageUsage.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';

// How full the storage of this browser is: progress is kept there.
export default function StorageUsage() {
  const used = useStorageUsed();
  return (
    <section className="account-panel" aria-labelledby="account-storage">
      <div className="account-heading">
        <h2 id="account-storage">{t.storage.title}</h2>
      </div>
      <div className="account-goal">
        <span>{t.storage.used(used, STORAGE_LIMIT)}</span>
        <span>{t.storage.percent((100 * used) / STORAGE_LIMIT)}</span>
        <Meter value={Math.min(used, STORAGE_LIMIT)} max={STORAGE_LIMIT} />
      </div>
    </section>
  );
}
