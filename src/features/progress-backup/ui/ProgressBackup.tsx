import { useRef, useState } from 'react';
import {
  exportProgress,
  importProgress,
} from '@/features/progress-backup/model/progressBackup.ts';
import { downloadFile, localDate } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { ActionSheet, WriteIcon } from '@/shared/ui/index.ts';
import '@/features/progress-backup/ui/progressBackup.css';

// Saves all learning progress to a file, or merges such a file into it. With `exportOnly` it
// only saves: the login page offers that to people who are logged out.
export default function ProgressBackup({
  exportOnly = false,
}: {
  exportOnly?: boolean;
}) {
  if (exportOnly) return <BackupActions exportOnly />;
  return (
    <ActionSheet title={t.backup.title} icon="download">
      <BackupActions exportOnly={false} />
    </ActionSheet>
  );
}

function BackupActions({ exportOnly }: { exportOnly: boolean }) {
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

  const status = message && <p role="status">{message}</p>;
  if (exportOnly) {
    return (
      <div className="progress-backup">
        <button type="button" onClick={download}>
          {t.backup.export}
        </button>
        <p>{t.backup.exportOnly}</p>
        {status}
      </div>
    );
  }
  return (
    <>
      <p>{t.backup.description}</p>
      <button type="button" className="sheet-action" onClick={download}>
        {t.backup.export}
        <WriteIcon name="download" />
      </button>
      <button
        type="button"
        className="sheet-action sheet-action-secondary"
        onClick={() => input.current?.click()}
      >
        <WriteIcon name="folder" />
        {t.backup.import}
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(event) => void upload(event.target.files?.[0])}
      />
      <p>{t.backup.hint}</p>
      {status}
    </>
  );
}
