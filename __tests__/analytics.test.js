const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');
const TAG = '<script data-goatcounter="https://bsav0016.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';

function htmlPages(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlPages(full);
    return entry.name.endsWith('.html') && !entry.name.startsWith('google') ? [full] : [];
  });
}

describe('website visit counter', () => {
  const pages = htmlPages(DOCS);

  it('is on every generated page exactly once, inside the head', () => {
    expect(pages.length).toBeGreaterThan(40);
    for (const file of pages) {
      const html = fs.readFileSync(file, 'utf8');
      expect(html.split(TAG).length - 1).toBe(1);
      expect(html.indexOf(TAG)).toBeLessThan(html.indexOf('</head>'));
    }
  });

  it('is not in the app', () => {
    const app = fs.readdirSync(path.join(__dirname, '..', 'app'), { recursive: true }).filter((f) => /\.(tsx?|js)$/.test(f));
    for (const file of app) {
      expect(fs.readFileSync(path.join(__dirname, '..', 'app', file), 'utf8')).not.toContain('goatcounter');
    }
  });

  it('is explained in the privacy policy', () => {
    const policy = fs.readFileSync(path.join(DOCS, 'privacy.md'), 'utf8');
    expect(policy).toContain('## Website visits');
    expect(policy).toContain('GoatCounter');
  });
});
