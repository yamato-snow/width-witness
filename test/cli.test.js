import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
mkdirSync('artifacts', { recursive: true });
const dir = mkdtempSync('artifacts/run-');

function execute(args, status, extra = {}) {
  const result = spawnSync(process.execPath, args, {
    encoding: 'utf8', timeout: 60_000, env: { ...process.env, ...extra }
  });
  assert.ifError(result.error);
  assert.equal(result.status, status, result.stdout + result.stderr);
  return result.stdout;
}

function scan(file, output, code, args = []) {
  execute(['src/cli.js', file, '--out', output, ...args], code);
  return JSON.parse(readFileSync(join(output, 'results.json'), 'utf8'));
}

test('the same generated spec fails on the defect and passes on the fix', () => {
  const before = join(dir, 'before');
  const broken = 'examples/broken.html';
  const fixed = 'examples/fixed.html';
  const result = scan(broken, before, 1);
  assert.equal(result.samples.length, 56);
  assert.deepEqual(result.ranges, [{ start: 400, end: 415, max: 16 }]);
  assert.deepEqual(result.widths, [399, 400, 415, 416]);
  const report = readFileSync(join(before, 'index.html'), 'utf8');
  for (const width of result.widths) {
    assert.ok(report.includes(`src="${width}.png"`));
    assert.equal(readFileSync(join(before, width + '.png')).toString('ascii', 1, 4), 'PNG');
  }
  const run = (file, code) => JSON.parse(execute([
    require.resolve('@playwright/test/cli'), 'test', '-c', before,
    '--output', join(dir, 'results'), '--reporter=json', '--workers=1'
  ], code, { WW_TARGET: file }));
  assert.deepEqual(run(broken, 1).suites[0].specs.map(spec => spec.ok), [true, false, false, true]);
  assert.equal(run(fixed, 0).stats.expected, 4);

  execute(['src/cli.js', fixed, '--out', before], 2);
  assert.equal(readFileSync(join(before, 'index.html'), 'utf8'), report);
  const after = scan(fixed, join(dir, 'after'), 0);
  assert.deepEqual(after.ranges, []);
  assert.equal(after.samples.length, 56);
  assert.ok(after.samples.every(s => s.excess === 0));
});

test('find a single failing pixel, ignore a scrollable child and skip scripts', () => {
  const file = join(dir, 'two words #1.html');
  writeFileSync(file, `<!doctype html><style>
    body { margin: 0 } section { overflow: auto } div { width: 500px }
    @media (width: 321px) { section { width: 322px } }
    @media (width: 323px) { section { width: 340px } }
    </style><section><div>Scrollable</div></section>
    <script>document.body.style.width = '999px'</script>`);
  const result = scan(file, join(dir, 'narrow'), 1, ['--from', '320', '--to', '323']);
  assert.deepEqual(result.samples.map(s => s.excess), [0, 1, 0, 17]);
});
