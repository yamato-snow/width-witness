#!/usr/bin/env node
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { group, measure, options, regression, witnesses } from './scan.js';
import { render } from './report.js';

async function run({ file, from, to, height, out }) {
  if (!(await stat(file)).isFile()) throw new Error('Expected a local HTML file.');
  await mkdir(dirname(out), { recursive: true });
  try {
    await mkdir(out);
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Output exists. Choose a new --out directory.');
    throw error;
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: from, height }, javaScriptEnabled: false,
      offline: true, serviceWorkers: 'block'
    });
    await page.goto(pathToFileURL(file).href);
    const samples = [];
    for (let width = from; width <= to; width++) {
      const { viewport, content } = await measure(page, width, height);
      if (viewport !== width) throw new Error(`Unexpected viewport at ${width}px. Use a standards-mode document.`);
      samples.push({ width, content, excess: Math.max(0, content - width) });
    }
    const ranges = group(samples);
    const widths = witnesses(ranges, from, to);
    const previews = widths.slice(0, 32);
    for (const width of previews) {
      const { content } = await measure(page, width, height);
      if (content !== samples[width - from].content) {
        throw new Error(`Page layout changed at ${width}px. Check for dynamic content.`);
      }
      await page.screenshot({ path: join(out, width + '.png'), animations: 'disabled' });
    }
    const result = { from, to, height, browser: browser.version(), ranges, widths, previews, samples };
    await writeFile(join(out, 'results.json'), JSON.stringify(result, null, 2) + '\n');
    await writeFile(join(out, 'width.spec.mjs'), regression(widths, height));
    await writeFile(join(out, 'index.html'), render(result));

    const failed = samples.filter(s => s.excess).length;
    console.log(`${failed} of ${samples.length} widths overflow (${from}–${to}px).`);
    for (const { start, end, max } of ranges) {
      console.log(`  ${start}–${end}px · up to +${max}px`);
    }
    console.log(`Report: ${join(out, 'index.html')}\nTest:   ${join(out, 'width.spec.mjs')}`);
    return failed ? 1 : 0;
  } finally {
    await browser.close();
  }
}

if (process.argv.includes('--help')) {
  console.log(`width-witness <file.html> [--from 375] [--to 430] [--height 560] [--out width-witness-report]

Scan a trusted static HTML file in offline Chromium, one CSS pixel at a time.
Use a new output directory. Exit: 0 fits, 1 overflow, 2 error.`);
} else {
  try {
    process.exitCode = await run(options(process.argv.slice(2)));
  } catch (error) {
    console.error('width-witness:', error.message);
    process.exitCode = 2;
  }
}
