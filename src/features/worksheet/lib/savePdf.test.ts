// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { savePdf } from '@/features/worksheet/lib/savePdf.ts';

it('downloads the bytes and replaces the previous file', () => {
  const created: string[] = [];
  const revoked: string[] = [];
  URL.createObjectURL = vi.fn((blob: Blob) => {
    created.push(blob.type);
    return `blob:${created.length}`;
  });
  URL.revokeObjectURL = vi.fn((url: string) => {
    revoked.push(url);
  });
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(() => {});

  savePdf(new Uint8Array([1, 2]), 'lesson');
  savePdf(new Uint8Array([3]), 'lesson-2');

  expect(created).toEqual(['application/pdf', 'application/pdf']);
  expect(revoked).toEqual(['blob:1']);
  expect(click).toHaveBeenCalledTimes(2);
  expect(document.body.querySelector('a')).toBeNull();
});
