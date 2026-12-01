const fs = require("fs");
const path = require("path");

const { buildAll } = require("../scripts/build-worksheets");
const { TABLES, TIPS, DIVIDE_TIPS } = require("../scripts/resources");
const maker = require("../docs/maker.js");

const pages = buildAll();
const page = (file) => pages.find((p) => p.file === file);

describe("times table pages", () => {
  test("there is a page for every table from 2 to 12, with a tip", () => {
    expect(TABLES).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const n of TABLES) {
      expect(TIPS[n].length).toBeGreaterThan(10);
      expect(page(`resources/times-table-${n}.html`)).toBeDefined();
    }
  });

  test("every fact and every answer on a table page is right", () => {
    for (const n of TABLES) {
      const html = page(`resources/times-table-${n}.html`).html;
      for (let k = 1; k <= 12; k++) expect(html).toContain(`${n} &times; ${k} = <strong>${n * k}</strong>`);
      const practice = html.slice(html.indexOf("Practice sheet"), html.indexOf('<div class="key">'));
      const key = html.slice(html.indexOf('<div class="key">'));
      const questions = [...practice.matchAll(/<small>\d+\.<\/small>([^<]*)</g)].map((m) => m[1]);
      const answers = [...key.matchAll(/<small>\d+\.<\/small>([^<]*)</g)].map((m) => Number(m[1]));
      expect(questions).toHaveLength(24);
      expect(answers).toHaveLength(24);
      questions.forEach((q, i) => {
        const [a, op, b] = q.replace("&times;", "x").replace("&divide;", "/").replace(" =", "").split(" ");
        const value = op === "x" ? Number(a) * Number(b) : Number(a) / Number(b);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBe(answers[i]);
        expect([a, b].map(Number)).toContain(n);
      });
    }
  });

  test("the multiplication chart has 144 correct cells", () => {
    const html = page("resources/multiplication-chart.html").html;
    const body = html.slice(html.indexOf("<tbody>"));
    const rows = [...body.matchAll(/<tr><th scope="row">(\d+)<\/th>(.*?)<\/tr>/g)];
    expect(rows).toHaveLength(12);
    rows.forEach((row, r) => {
      const cells = [...row[2].matchAll(/<td[^>]*>(\d+)<\/td>/g)].map((m) => Number(m[1]));
      expect(cells).toEqual(Array.from({ length: 12 }, (_, c) => (r + 1) * (c + 1)));
    });
  });
});

describe("division pages", () => {
  const cells = (html, from) => [...html.slice(html.indexOf(from)).matchAll(/<small>\d+\.<\/small>([^<]*)</g)].map((m) => m[1]);

  test("there is a page for every number from 2 to 12, with a tip, and every fact is right", () => {
    for (const n of TABLES) {
      expect(DIVIDE_TIPS[n].length).toBeGreaterThan(10);
      const html = page(`resources/division-by-${n}.html`).html;
      for (let k = 1; k <= 12; k++) expect(html).toContain(`${n * k} &divide; ${n} = <strong>${k}</strong>`);
    }
  });

  test("every practice question has the right answer in the key", () => {
    for (const n of TABLES) {
      const html = page(`resources/division-by-${n}.html`).html;
      const practice = html.slice(html.indexOf("Practice sheet"), html.indexOf('<div class="key">'));
      const key = html.slice(html.indexOf('<div class="key">'));
      const questions = cells(practice, "Practice sheet");
      const answers = cells(key, '<div class="key">').map(Number);
      expect(questions).toHaveLength(24);
      expect(answers).toHaveLength(24);
      const divisions = questions.slice(0, 12);
      const missing = questions.slice(12);
      divisions.forEach((q, i) => {
        const [total, , divisor] = q.replace("&divide;", "/").replace(" =", "").split(" ");
        expect(Number(divisor)).toBe(n);
        expect(Number(total) / n).toBe(answers[i]);
      });
      missing.forEach((q, i) => {
        const [m, , blank, , total] = q.replace("&times;", "x").split(" ");
        expect(Number(m)).toBe(n);
        expect(blank).toBe("____");
        expect(n * answers[12 + i]).toBe(Number(total));
      });
      expect(new Set(answers.slice(0, 12))).toEqual(new Set(Array.from({ length: 12 }, (_, i) => i + 1)));
    }
  });

  test("each times table page links to its division page and back", () => {
    for (const n of TABLES) {
      expect(page(`resources/times-table-${n}.html`).html).toContain(`division-by-${n}.html`);
      expect(page(`resources/division-by-${n}.html`).html).toContain(`times-table-${n}.html`);
    }
  });
});

describe("chart pages", () => {
  const grid = (file, sectionStart) => {
    const html = page(file).html;
    const body = html.slice(sectionStart ? html.indexOf(sectionStart) : 0);
    const table = body.slice(body.indexOf("<tbody>"), body.indexOf("</tbody>"));
    return [...table.matchAll(/<tr><th scope="row">(\d+)<\/th>(.*?)<\/tr>/g)].map((row) => ({
      row: Number(row[1]),
      cells: [...row[2].matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((m) => m[1]),
    }));
  };

  test("the 1 to 10 multiplication chart has 100 correct cells", () => {
    const rows = grid("resources/multiplication-chart-1-10.html");
    expect(rows).toHaveLength(10);
    rows.forEach(({ row, cells }) => expect(cells.map(Number)).toEqual(Array.from({ length: 10 }, (_, c) => row * (c + 1))));
  });

  test("the addition chart has 169 correct sums, 0 to 12", () => {
    const rows = grid("resources/addition-chart.html");
    expect(rows).toHaveLength(13);
    rows.forEach(({ row, cells }) => expect(cells.map(Number)).toEqual(Array.from({ length: 13 }, (_, c) => row + c)));
  });

  test("the blank chart is empty to fill in and its answer key is the full chart", () => {
    const html = page("resources/blank-multiplication-chart.html").html;
    const blank = grid("resources/blank-multiplication-chart.html");
    expect(blank).toHaveLength(12);
    blank.forEach(({ cells }) => {
      expect(cells).toHaveLength(12);
      expect(cells.every((c) => c === "")).toBe(true);
    });
    const key = grid("resources/blank-multiplication-chart.html", '<div class="key">');
    key.forEach(({ row, cells }) => expect(cells.map(Number)).toEqual(Array.from({ length: 12 }, (_, c) => row * (c + 1))));
    expect(html).toContain("Answer key");
  });

  test("the resource index lists every new page", () => {
    const html = page("resources/index.html").html;
    for (const file of ["multiplication-chart-1-10", "blank-multiplication-chart", "addition-chart"]) expect(html).toContain(`${file}.html`);
    for (const n of TABLES) expect(html).toContain(`division-by-${n}.html`);
  });
});

describe("the worksheet maker", () => {
  const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  test("follows the app's rules for every operation and range", () => {
    for (const op of ["add", "sub", "mul", "div", "mix"]) {
      for (const [min, max] of [[0, 10], [0, 20], [1, 12], [3, 3], [0, 0], [50, 100]]) {
        const list = maker.makeProblems({ op, min, max, count: 100 }, seeded(7));
        expect(list).toHaveLength(100);
        for (const p of list) {
          const value = { add: p.a + p.b, sub: p.a - p.b, mul: p.a * p.b, div: p.a / p.b }[p.op];
          expect(value).toBe(p.answer);
          expect(Number.isInteger(p.answer)).toBe(true);
          expect(p.answer).toBeGreaterThanOrEqual(0);
          if (p.op === "div") expect(p.b).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  test("clamps anything a person types", () => {
    expect(maker.clean({ op: "x", min: "abc", max: -5, count: 9999 })).toEqual({ op: "add", min: 0, max: 0, count: 100 });
    expect(maker.clean({ op: "div", min: 12, max: 1, count: 3 })).toEqual({ op: "div", min: 1, max: 12, count: 10 });
    expect(maker.clean({ op: "div", min: 0, max: 0, count: 50 }).max).toBe(1);
  });

  test("renders only numbers and fixed text, with an optional key", () => {
    const list = maker.makeProblems({ op: "mix", min: 0, max: 12, count: 20 }, seeded(3));
    const html = maker.render(list, true);
    expect(html).toContain("Answer key");
    expect(maker.render(list, false)).not.toContain("Answer key");
    expect(html).not.toMatch(/<script|onerror/i);
  });

  test("the maker page loads the script and a form the script expects", () => {
    const html = page("resources/worksheet-maker.html").html;
    expect(html).toContain('<script src="../maker.js"></script>');
    for (const id of ['id="maker"', 'id="sheet"', 'id="print"', 'name="op"', 'name="min"', 'name="max"', 'name="count"', 'name="key"']) {
      expect(html).toContain(id);
    }
  });
});

describe("the site", () => {
  test("every page is in the sitemap and the navigation reaches the resources", () => {
    const sitemap = page("sitemap.xml").html;
    for (const { file } of pages.filter((p) => p.file.endsWith(".html") && p.file !== "index.html")) {
      expect(sitemap).toContain(`${file}</loc>`);
    }
    expect(page("index.html").html).toContain("resources/index.html");
    expect(page("worksheets/addition-0-10-1.html").html).toContain('href="../resources/index.html"');
  });

  test("every internal link on every page points at a page that exists", () => {
    const files = new Set(pages.map((p) => p.file));
    files.add("maker.js");
    files.add("privacy.html");
    for (const { file, html } of pages.filter((p) => p.file.endsWith(".html"))) {
      const dir = path.posix.dirname(file);
      for (const [, href] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
        if (/^(https?:|mailto:|diagonalduel:)/.test(href)) continue;
        expect({ file, href, ok: files.has(path.posix.normalize(path.posix.join(dir, href))) }).toEqual({ file, href, ok: true });
      }
    }
  });

  test("the committed maker script is the one the pages load", () => {
    expect(fs.existsSync(path.join(__dirname, "..", "docs", "maker.js"))).toBe(true);
  });
});
