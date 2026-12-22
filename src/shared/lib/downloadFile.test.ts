// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { downloadFile } from '@/shared/lib/downloadFile.ts';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('downloads the content under its name and frees it later', () => {
  vi.useFakeTimers();
  const create = vi.fn((_blob: Blob) => 'blob:1');
  const revoke = vi.fn();
  URL.createObjectURL = create;
  URL.revokeObjectURL = revoke;
  const names: string[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download);
  });

  downloadFile(new Uint8Array([1, 2]), 'application/pdf', 'lesson.pdf');

  expect(create.mock.calls[0]![0].type).toBe('application/pdf');
  expect(names).toEqual(['lesson.pdf']);
  expect(document.querySelector('a')).toBeNull();
  expect(revoke).not.toHaveBeenCalled();
  vi.runAllTimers();
  expect(revoke).toHaveBeenCalledWith('blob:1');
});
