import { useRef, useState } from 'react';
import {
  exportProgress,
  importProgress,
} from '@/features/progress-backup/model/progressBackup.ts';
import { downloadFile, localDate } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import '@/features/progress-backup/ui/progressBackup.css';

// Saves all learning progress to a file, or merges such a file into it. With `exportOnly` it
// only saves: the login page offers that to people who are logged out.
export default function ProgressBackup({
  exportOnly = false,
}: {
  exportOnly?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function download() {
    try {
      downloadFile(
        exportProgress(),
        'application/json',
        `easy-chinese-progress-${localDate()}.json`,
      );
      setMessage(t.backup.exported);
    } catch {
      setMessage(t.backup.exportFailed);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      importProgress(await file.text());
      setMessage(t.backup.imported);
    } catch {
      setMessage(t.backup.importFailed);
    }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="progress-backup">
      <div className="progress-backup-actions">
        <button type="button" onClick={download}>
          {t.backup.export}
        </button>
        {!exportOnly && (
          <>
            <button type="button" onClick={() => input.current?.click()}>
              {t.backup.import}
            </button>
            <input
              ref={input}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(event) => void upload(event.target.files?.[0])}
            />
          </>
        )}
      </div>
      <p>{exportOnly ? t.backup.exportOnly : t.backup.description}</p>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
