import { useState } from 'react';
import {
  syncNow,
  useLastSync,
  type SyncResult,
} from '@/features/account/model/sync.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/features/account/ui/syncPanel.css';

// Syncs by hand, and says when `account` was last synced on this device (local time).
export default function SyncPanel({ account }: { account: string }) {
  const last = useLastSync(account);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SyncResult>();

  const sync = async () => {
    setBusy(true);
    setResult(undefined);
    setResult(await syncNow());
    setBusy(false);
  };

  return (
    <div className="sync-panel">
      <p>{t.sync.description}</p>
      <button
        type="button"
        className="accent-pill"
        aria-disabled={busy}
        onClick={() => {
          if (!busy) void sync();
        }}
      >
        <WriteIcon name="restart" />
        {busy ? t.sync.running : t.sync.now}
      </button>
      <p className="sync-last">
        {last === undefined ? (
          t.sync.never
        ) : (
          <>
            {t.sync.last}{' '}
            <time dateTime={new Date(last).toISOString()}>
              {formatDateTime(last)}
            </time>
          </>
        )}
      </p>
      <p className="sync-result" role="status">
        {result && t.sync.results[result]}
      </p>
    </div>
  );
}
