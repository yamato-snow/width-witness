import test from 'node:test';
import assert from 'node:assert/strict';
import { group, witnesses, options } from '../src/scan.js';

function samples(values) {
  return values.map((excess, i) => ({ width: i + 320, excess }));
}

test('group consecutive failures and keep a shared good neighbor once', () => {
  const ranges = group(samples([0, 1, 5, 0, 1, 0]));
  assert.deepEqual(ranges, [
    { start: 321, end: 322, max: 5 },
    { start: 324, end: 324, max: 1 }
  ]);
  assert.deepEqual(witnesses(ranges, 320, 325), [320, 321, 322, 323, 324, 325]);
});

test('never sample outside the requested range', () => {
  assert.deepEqual(witnesses(group(samples([2, 1, 0, 2])), 320, 323), [320, 321, 322, 323]);
  assert.deepEqual(witnesses([], 320, 323), [320, 323]);
  for (const value of [0, 1]) {
    assert.deepEqual(witnesses(group(samples([value])), 320, 320), [320]);
  }
});

test('reject invalid widths, unsupported sources and missing arguments', () => {
  for (const args of [['--to', 'NaN'], ['--from', '320.5'], ['--to', '200'],
    ['--height', '0'], ['--from', '1'], ['--to', '5000'], ['--out', ''], ['--unknown']]) {
    assert.throws(() => options(['page.html', ...args]));
  }
  for (const path of ['file:///x.html', 'https://example.org/x.html', 'notes.md']) {
    assert.throws(() => options([path]));
  }
  assert.throws(() => options([]));
});
