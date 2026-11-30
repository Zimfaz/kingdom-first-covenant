// Branded PDF: the Kingdom First Covenant lawyer brief, styled like the Kingdom First Life brief with Covenant colours.
// Run: node docs/legal/build-brief.cjs (needs the Kingdom First Life repo beside this one for brand/colours.json and fonts).
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const R = path.resolve(__dirname, '../../../kingdom-first-life-app'); // brand colours and fonts live in the Kingdom First Life repo
const ALLC = JSON.parse(fs.readFileSync(path.join(R, 'brand/colours.json'), 'utf8')); const C = ALLC.kfl, V = ALLC.covenant;
const L = C.light, D = C.dark, LF = C.leaves, h = x => '#' + x;

const md2html = md => execFileSync('pandoc', ['-f', 'markdown+lists_without_preceding_blankline', '-t', 'html5', '--wrap=none'], { input: md }).toString()
  .replace(/<colgroup>[\s\S]*?<\/colgroup>\n?/g, '').replace(/ class="(odd|even|header)"/g, '');
const OUT = 'Kingdom-First-Covenant-lawyer-brief-2026-11-30.pdf';
const SUB = 'Equality, data protection, online safety, safeguarding, consumer law and trade marks for Kingdom First Covenant, our Christian introductions-for-marriage app.';
const brief = md2html(fs.readFileSync(path.join(__dirname, 'lawyer-brief-covenant-2026-11-30.md'), 'utf8'));
const policy = md2html(fs.readFileSync(path.join(__dirname, 'lawyer-brief-covenant-appendix-2026-11-30.md'), 'utf8'));

const face = (fam, file, w, st) => `@font-face{font-family:'${fam}';src:url(data:font/ttf;base64,${fs.readFileSync(file).toString('base64')});font-weight:${w};font-style:${st}}`;
const cf = path.join(R, 'marketing/video/fonts'), pf = path.join(R, 'brand/fonts');
const fonts = [['Medium', 500, 'normal'], ['MediumItalic', 500, 'italic'], ['SemiBold', 600, 'normal'], ['SemiBoldItalic', 600, 'italic'], ['Bold', 700, 'normal']]
  .map(([n, w, s]) => face('Cormorant Garamond', `${cf}/CormorantGaramond-${n}.ttf`, w, s)).join('') +
  [['400Regular', 400, 'normal'], ['400Regular_Italic', 400, 'italic'], ['600SemiBold', 600, 'normal'], ['700Bold', 700, 'normal']]
  .map(([n, w, s]) => face('IBM Plex Sans', `${pf}/IBMPlexSans-${n}.ttf`, w, s)).join('');

// Covenant icon (concept A): cream crown, two joined wine rings, gold bar, on navy.
const W = h(V.accent), CR = h(D.cream);
const logo = (sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 120 120" aria-label="Kingdom First Covenant logo"><rect width="120" height="120" rx="26" fill="${h(C.navy)}"/><g transform="translate(14 8) scale(.76)"><path fill="${CR}" d="M14 90 L9 14 L36 40 L60 2 L84 40 L111 14 L106 90 Z"/><circle cx="48" cy="64" r="15" fill="none" stroke="${W}" stroke-width="6"/><circle cx="72" cy="64" r="15" fill="none" stroke="${W}" stroke-width="6"/><path d="M61.59 70.34 A15 15 0 0 1 55.50 76.99" fill="none" stroke="${CR}" stroke-width="10"/><path d="M61.59 70.34 A15 15 0 0 1 55.50 76.99" fill="none" stroke="${W}" stroke-width="6"/><path d="M58.41 57.66 A15 15 0 0 1 64.50 51.01" fill="none" stroke="${CR}" stroke-width="10"/><path d="M58.41 57.66 A15 15 0 0 1 64.50 51.01" fill="none" stroke="${W}" stroke-width="6"/><path fill="${h(LF.live)}" d="M12 96h96v10H12Z"/></g></svg>`;

const css = `${fonts}
@page{size:A4;margin:20mm 18mm 20mm}
:root{--ink:${h(L.ink)};--muted:${h(L.muted)};--line:${h(L.line)};--sunk:${h(L.sunk)};--purple:${h(V.accent)};--tint:${h(V.tint)};--navy:${h(C.navy)};--cream:${h(D.cream)};--lilac:${h(V.dark.eyebrow)}}
html,body{margin:0;background:#fff}
body{font-family:'IBM Plex Sans',Arial,sans-serif;color:var(--ink);font-size:10pt;line-height:1.5}
.cover{width:210mm;height:297mm;margin:0;background:var(--navy);color:var(--cream);box-sizing:border-box;padding:34mm 22mm 24mm;display:flex;flex-direction:column;break-after:page}
.wm{display:flex;align-items:center;gap:7mm}
.wm b{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:23pt;letter-spacing:.16em;color:var(--cream)}
.wm i{font-family:'Cormorant Garamond',serif;font-weight:500;font-size:23pt;color:${h(V.dark.eyebrow)};margin-left:3mm;letter-spacing:.02em}
.cover .eb{margin-top:42mm;font-weight:600;font-size:9.5pt;letter-spacing:.18em;text-transform:uppercase;color:var(--lilac)}
.cover h1{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:44pt;line-height:1.05;margin:5mm 0 0}
.cover .lead{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:17pt;line-height:1.3;color:var(--cream);opacity:.92;margin:6mm 0 0;max-width:150mm}
.pills{display:flex;gap:3mm;margin-top:12mm}
.pills span{width:40mm;text-align:center;font-family:'Cormorant Garamond',serif;font-weight:700;font-size:13pt;color:var(--navy);border-radius:20mm;padding:1.6mm 0}
.meta{margin-top:auto;border-top:1px solid ${h(D.line)};padding-top:6mm;display:grid;grid-template-columns:1fr 1fr;gap:3mm 10mm;font-size:9pt;color:${h(D.muted)}}
.meta b{display:block;color:var(--cream);font-weight:600;font-size:9.5pt}
.conf{margin-top:7mm;font-size:8.5pt;color:${h(D.muted)}}
h2{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:21pt;line-height:1.15;color:var(--ink);margin:9mm 0 3mm;padding-top:3mm;border-top:2px solid var(--purple);break-after:avoid}
main>h2:first-child{margin-top:0}
h3{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:14pt;margin:6mm 0 2mm;color:var(--ink);break-after:avoid}
p{margin:0 0 2.6mm}
strong{color:var(--ink)}
ul,ol{margin:0 0 3mm;padding-left:6mm}
li{margin:0 0 1.2mm}
ol li::marker{color:var(--purple);font-weight:600}
ul li::marker{color:var(--purple)}
table{width:100%;border-collapse:collapse;margin:2mm 0 4mm;font-size:9pt;break-inside:auto}
thead{display:table-header-group}
th{background:var(--sunk);text-align:left;font-weight:600;padding:2mm 2.4mm;border-bottom:1px solid var(--line)}
td{padding:2mm 2.4mm;border-bottom:1px solid var(--line);vertical-align:top}
tr{break-inside:avoid}
a{color:var(--purple)}
.app{break-before:page}
.app .eb{font-weight:600;font-size:9pt;letter-spacing:.18em;text-transform:uppercase;color:var(--purple)}
.app h2.t{border:0;margin:2mm 0 2mm;padding:0;font-size:28pt}
.note{background:var(--tint);border-left:3px solid var(--purple);padding:3mm 4mm;margin:3mm 0 6mm;font-size:9pt;color:var(--ink)}
.policy h3.ph{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:16pt;margin:7mm 0 2mm;padding-top:2mm;border-top:1px solid var(--line)}
.policy h3{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:15pt;margin:7mm 0 2mm;padding-top:2mm;border-top:1px solid var(--line)}
blockquote{margin:2mm 0 3mm;padding:2mm 4mm;border-left:3px solid var(--purple);background:var(--tint);font-family:'Cormorant Garamond',serif;font-size:12.5pt;font-style:italic}
blockquote p{margin:0 0 1mm}`;

const pill = (t, c) => `<span style="background:${h(c)}">${t}</span>`;
const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Lawyer brief: Kingdom First Covenant</title><style>${css}</style></head><body>
<section class="cover">
  <div class="wm">${logo(64)}<div><b>KINGDOM FIRST</b><i>Covenant</i></div></div>
  <p class="eb">Confidential · for legal advice</p>
  <h1>Lawyer brief</h1>
  <p class="lead">${SUB}</p>
  <div class="pills">${pill('Faith first', V.dark.eyebrow)}${pill('Photos second', LF.live)}</div>
  <div class="meta">
    <div><b>Kingdom First Life Limited</b>Company 17555352 · ICO ZC308175<br>124 City Road, London EC1V 2NX</div>
    <div><b>30 November 2026</b>Covenant only; Kingdom First Life has its own brief<br>First answer: Fri 29 January 2027<br>Contact: support@kingdomfirstlife.com</div>
  </div>
  <p class="conf">Prepared from the app's code, prototype and our decisions with the help of AI. Please treat every fact as one to confirm with us.</p>
</section>
<main>${brief}</main>
<section class="app">
  <p class="eb">Appendix</p>
  <h2 class="t">Wording on screen today</h2>
  <div class="note">Draft wording from the early build (made-up accounts only), for your review with questions 2, 4, 5 and 10. Nothing here has been shown to a real user.</div>
  <div class="policy">${policy}</div>
</section>
</body></html>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  // The cover is printed on its own (no footer), the rest with page numbers, then joined with pdfunite.
  const [cov, rest] = html.split('<main>'), tmp = path.join(require('os').tmpdir(), 'kfc-brief');
  fs.mkdirSync(tmp, { recursive: true });
  await p.setContent(cov + '<style>@page{margin:0}</style></body></html>'); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: tmp + '/a.pdf', width: '210mm', height: '297mm', printBackground: true, pageRanges: '1' });
  await p.setContent(cov.replace(/<section class="cover">[\s\S]*?<\/section>/, '') + '<main>' + rest); await p.evaluate(() => document.fonts.ready);
  const foot = `<div style="width:100%;font-family:Arial,sans-serif;font-size:7.5pt;color:${h(L.muted)};padding:0 18mm;display:flex;justify-content:space-between"><span>Kingdom First Covenant · Lawyer brief · Confidential</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
  await p.pdf({ path: tmp + '/b.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: foot });
  await b.close();
  execFileSync('pdfunite', [tmp + '/a.pdf', tmp + '/b.pdf', path.join(__dirname, OUT)]); console.log('ok');
})();
