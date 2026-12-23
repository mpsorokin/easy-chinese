// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { downloadFile } from '@/shared/lib/index.ts';
import type { PdfFile } from './pdfJob.ts';
import { usePdfJob } from './usePdfJob.ts';

vi.mock('@/shared/lib/downloadFile.ts', () => ({ downloadFile: vi.fn() }));

it('discards a cancelled standard report even if it finishes after the teacher copy', async () => {
  const file = { bytes: new Uint8Array([1]), pages: 1, fileName: 'lesson' };
  let finish!: (file: PdfFile) => void;
  const pending = new Promise<PdfFile>((resolve) => {
    finish = resolve;
  });
  const { result } = renderHook(() =>
    usePdfJob<string>((_, audience) =>
      audience === 'standard' ? pending : Promise.resolve(file),
    ),
  );
  act(() => result.current.open('lesson'));
  let first: Promise<void>;
  act(() => {
    first = result.current.print();
  });
  act(() => {
    result.current.close();
    result.current.open('lesson');
  });
  await act(() => result.current.print('laoshi'));
  await act(async () => {
    finish({ ...file, pages: 2 });
    await first;
  });
  expect(downloadFile).toHaveBeenCalledOnce();
  expect(downloadFile).toHaveBeenCalledWith(
    file.bytes,
    'application/pdf',
    'lesson-laoshi.pdf',
  );
  expect(result.current.state).toEqual({ status: 'done', pages: 1 });
});
