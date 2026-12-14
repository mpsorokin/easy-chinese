import { useRef, useState } from 'react';
import {
  exportClassProgress,
  importClassProgress,
} from '@/pages/my-classes/model/classProgressBackup.ts';
import { localDate } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import ClassHskCoverage from './ClassHskCoverage.tsx';

export default function ClassProgressBackup() {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([exportClassProgress()], { type: 'application/json' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = `my-classes-progress-${localDate()}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(t.classBackup.exported);
    } catch {
      setMessage(t.classBackup.exportFailed);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      importClassProgress(await file.text());
      setMessage(t.classBackup.imported);
    } catch {
      setMessage(t.classBackup.importFailed);
    }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="class-backup">
      <div className="class-backup-actions">
        <button type="button" onClick={download}>
          {t.classBackup.export}
        </button>
        <button type="button" onClick={() => input.current?.click()}>
          {t.classBackup.import}
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => void upload(event.target.files?.[0])}
        />
      </div>
      <p>{t.classBackup.description}</p>
      <ClassHskCoverage />
      {message && <p role="status">{message}</p>}
    </div>
  );
}
