import { useRef, useState } from 'react';
import {
  exportClassProgress,
  importClassProgress,
} from '@/pages/my-classes/model/classProgressBackup.ts';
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
      link.download = `my-classes-progress-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Progress exported.');
    } catch {
      setMessage('Could not export progress. Please check browser storage.');
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      importClassProgress(await file.text());
      setMessage('Progress imported. Best scores and mistakes were combined.');
    } catch {
      setMessage(
        'Could not import progress. Check that this is a valid My Classes backup.',
      );
    }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="class-backup">
      <div className="class-backup-actions">
        <button type="button" onClick={download}>
          Export progress
        </button>
        <button type="button" onClick={() => input.current?.click()}>
          Import progress
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => void upload(event.target.files?.[0])}
        />
      </div>
      <p>
        Save or transfer your class stars and review queue. Import keeps your
        best scores and completed repetitions.
      </p>
      <ClassHskCoverage />
      {message && <p role="status">{message}</p>}
    </div>
  );
}
