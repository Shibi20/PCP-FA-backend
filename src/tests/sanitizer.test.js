import { describe, expect, it } from 'vitest';
import { sanitizeRecord } from '../utils/sanitizer.js';

describe('sanitizeRecord', () => {
  it('trims strings and removes nullish fields', () => {
    expect(sanitizeRecord({ title: '  Hello   World  ', x: null })).toEqual({ title: 'Hello World' });
  });
});
