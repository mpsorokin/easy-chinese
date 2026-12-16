// Tests only (vitest setupFiles): every test of a DOM file starts with empty storage and
// no rendered tree left from the test before. Not part of the public API.
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { _resetStoredValues } from '../storage.ts';

// Files run in node unless they ask for jsdom; those have neither storage nor a document.
if (typeof window !== 'undefined') {
  beforeEach(() => {
    localStorage.clear();
    _resetStoredValues();
  });
  afterEach(cleanup);
}
