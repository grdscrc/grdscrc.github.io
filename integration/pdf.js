// Génère les PDF du CV et vérifie qu'ils sont corrects.
// Usage : node integration/pdf.js [dossier de sortie] [URL de base]
// Utilisé par les tests (test.yml) et par la génération (pdf.yml).
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const OUT_DIR = process.argv[2] || fs.mkdtempSync(path.join(require('os').tmpdir(), 'cv-pdf-'));
const BASE = (process.argv[3] || 'http://localhost:3456').replace(/\/$/, '');

const PAGES = [
  { label: 'FR', url: `${BASE}/`, file: 'resume-cv-IgorDescayrac.pdf', expected: ['Igor', 'Descayrac', 'Expérience', 'Formation'] },
  { label: 'EN', url: `${BASE}/english/`, file: 'resume-cv-IgorDescayrac-en.pdf', expected: ['Igor', 'Descayrac', 'Experience', 'Education'] },
];

// Les objets page de Skia ne sont pas compressés : "/Type /Page" (et non "/Pages").
const countPages = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length;

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const errors = [];

  for (const { label, url, file, expected } of PAGES) {
    const tab = await browser.newPage();
    const res = await tab.goto(url, { waitUntil: 'networkidle0' });
    if (!res || !res.ok()) {
      errors.push(`[${label}] ${url} a répondu ${res ? res.status() : 'rien'}`);
      await tab.close();
      continue;
    }

    await tab.emulateMediaType('print');
    const text = await tab.evaluate(() => document.body.textContent);
    const missing = expected.filter((t) => !text.includes(t));
    if (missing.length) errors.push(`[${label}] texte attendu absent : ${missing.join(', ')}`);

    const out = path.join(OUT_DIR, file);
    const pdf = await tab.pdf({
      path: out,
      format: 'A4',
      printBackground: true, // marges : @page de assets/print.css
    });
    const pages = countPages(Buffer.from(pdf));
    if (pages !== 1) errors.push(`[${label}] ${pages} page(s) au lieu de 1`);

    console.log(`  [${label}] ${out} — ${pages} page(s)${missing.length ? '' : ', contenu OK'}`);
    await tab.close();
  }

  await browser.close();
  if (errors.length) {
    console.error(`\nÉCHEC :\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  console.log('\nPASS — PDF FR et EN sur une page A4');
})();
