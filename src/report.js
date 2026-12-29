// Only measured numbers and fixed labels go into this offline report.
export function render({ from, to, height, ranges, samples, widths, previews, browser }) {
  const count = samples.filter(s => s.excess).length;
  const peak = Math.max(...samples.map(s => s.excess));
  const unit = n => `${n}px`;
  const span = ({ start, end }) => start === end ? unit(start) : `${start}–${end}px`;
  const title = count === 0 ? 'Every width fits'
    : ranges.length === 1 ? 'Overflow at ' + span(ranges[0])
    : `Overflow in ${ranges.length} ranges`;
  const strip = samples.map(({ width, excess }) =>
    `<i class="${excess ? 'fail' : ''}" title="${width}px · +${excess}px"></i>`).join('');
  const cards = previews.map(width => {
    const { excess } = samples[width - from];
    return `<a class="card ${excess ? 'bad' : ''}" href="${width}.png">
      <div><b>${width}px</b><span>${excess ? '+' + excess + 'px' : 'Fits'}</span></div>
      <img alt="Viewport at ${width}px" src="${width}.png" loading="lazy">
    </a>`;
  }).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Width Witness</title>
<style>
*{box-sizing:border-box}
:root{--ink:#172239;--sub:#56637c;--line:#d7deea;--red:#bc2b33;--green:#08735d}
body{margin:0;background:#f5f7fb;color:var(--ink);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:1190px;margin:auto;padding:26px clamp(16px,4vw,48px)}
header,section,.bar,.card div,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header{padding-bottom:18px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-size:20px;letter-spacing:-.7px}
.logo{background:var(--ink);border-radius:9px;padding:6px;display:flex}
small,footer,.bar{font:13px/1.5 ui-monospace,monospace;color:var(--sub)}
section{margin:24px 0 18px}
h1,h2,p{margin:0}
h1{font-size:clamp(26px,4vw,46px);line-height:1.1;letter-spacing:-.05em}
p{color:var(--sub);margin-top:7px}
h2{font-size:20px;letter-spacing:-.6px}
.status,.card span{color:var(--green);background:#d9f6eb;font-weight:650;border-radius:30px;padding:6px 12px;font-size:14px}
.bad span,.status.bad{color:var(--red);background:#ffe2df}
.chart,.card{background:white;border:1px solid var(--line);border-radius:16px;padding:18px 22px;box-shadow:0 3px 6px #17223905}
.strip{display:flex;overflow:hidden;height:36px;border-radius:6px;margin:8px 0}
i{flex:1;background:#20ad8e;box-shadow:inset -1px 0 #fff}
i.fail{background:repeating-linear-gradient(125deg,#f05249 0 6px,#d93f38 6px 9px)}
.dense i{box-shadow:none}.dense i.fail{outline:1px solid #d93f38}
.key{display:flex;gap:18px;font:600 13px -apple-system,BlinkMacSystemFont,sans-serif}
.key span{display:flex;align-items:center;gap:6px}
.key i{width:12px;height:12px;border-radius:3px;flex:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,218px),1fr));gap:14px;align-items:start}
.card{min-width:0;color:inherit;padding:0;overflow:hidden;text-decoration:none}
.card:hover,.card:focus-visible{outline:3px solid #5475f2}
.card div{padding:12px 14px;font-size:19px;font-variant-numeric:tabular-nums;letter-spacing:-.5px}
.card span{padding:3px 10px;letter-spacing:0}
img{display:block;width:100%;border-top:1px solid var(--line)}
.card.bad{border-color:#f39084}
footer{margin-top:22px;border-top:1px solid var(--line);padding-top:16px}
footer a{color:#284383}
details{margin-top:12px}
@media(max-width:540px){.grid{grid-template-columns:1fr}.chart{padding:14px}main{padding-top:18px}}
</style></head>
<body><main>
<header><b class="brand"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#87f4d4" stroke-width="2"><path d="M2 3v18M22 3v18M6 12h12M10 8l-4 4 4 4m4-8 4 4-4 4"/></svg></span>Width Witness</b>
<small>Chromium ${browser} · ${height}px high</small></header>
<section><div><h1>${title}</h1><p>${samples.length} widths checked in 1px steps · Peak overflow: ${peak}px</p></div>
<span class="status ${count ? 'bad' : ''}">${count} / ${samples.length} failing</span></section>
<div class="chart"><div class="bar"><b>Viewport width</b><div class="key"><span><i></i>Fits</span><span><i class="fail"></i>Overflow</span></div></div>
<div class="strip ${samples.length > 200 ? 'dense' : ''}" aria-hidden="true">${strip}</div>
<div class="bar">${unit(from)}<span>${unit(to)}</span></div>
${ranges.length > 1 ? `<details><summary>View all affected widths</summary>${ranges.map(span).join(', ')}</details>` : ''}
</div>
<section><h2>${count ? 'Boundary snapshots' : 'Endpoint snapshots'}</h2>
<small>${previews.length < widths.length ? 'First 32 shown · ' : ''}Open a snapshot at full size ↗</small></section>
<div class="grid">${cards}</div>
<footer><a href="results.json">Measurements (JSON)</a><a href="width.spec.mjs" download>Playwright test · ${widths.length} width${widths.length === 1 ? '' : 's'} ↓</a></footer>
</main></body></html>`;
}
