/**
 * The extra pages under docs/resources/: a printable multiplication chart, a page for each times table (the table, a
 * practice sheet and its key, and a tip), a worksheet maker that runs in the browser, a progress tracker and a short guide
 * to running a mad minute. Built by build-worksheets.js, which owns the layout, the links and the sitemap.
 */

const TIPS = {
  2: 'Double the number. Every answer is even.',
  3: 'Add the digits of any answer up to 3 x 12 and you get 3, 6 or 9. If you do not, check it again.',
  4: 'Double it, then double again.',
  5: 'Every answer ends in 0 or 5. For an even number, halve it and add a zero: 5 x 8 is half of 80.',
  6: 'Think 5 x the number, then add one more of the number. For an even number the answer ends in the same digit: 6 x 4 = 24, 6 x 8 = 48.',
  7: 'The hard one. Learn 7 x 6 = 42 and 7 x 8 = 56 ("5, 6, 7, 8": 56 = 7 x 8), then the rest come from the facts you already know.',
  8: 'Double, double and double again: 8 x 3 is 3, 6, 12, 24.',
  9: 'For 9 x 1 up to 9 x 10 the digits of the answer add up to 9 (9 x 7 = 63, 6 + 3 = 9). Or take the number times 10, then subtract the number.',
  10: 'Add a zero.',
  11: 'Up to 11 x 9 the answer is the digit twice: 11 x 6 = 66. Then 11 x 10 = 110, 11 x 11 = 121, 11 x 12 = 132.',
  12: 'Do 10 x the number, then add 2 x the number: 12 x 7 is 70 + 14 = 84.',
};

const TABLES = Object.keys(TIPS).map(Number);

// How to divide by each number, from the divisibility rules and the times table it undoes. Plain facts only.
const DIVIDE_TIPS = {
  2: 'Halve it. A number divides by 2 exactly when it is even, so the answers here are the halves of 2, 4, 6, ... 24.',
  3: 'A number divides by 3 exactly when its digits add up to a multiple of 3: 51 is 5 + 1 = 6, so 51 divides by 3. Then think of the 3 times table backwards.',
  4: 'Halve it, then halve again. 36 divided by 4 is half of 18, which is 9.',
  5: 'A number divides by 5 exactly when it ends in 0 or 5. Double it, then divide by 10: 45 doubled is 90, so 45 divided by 5 is 9.',
  6: 'A number divides by 6 exactly when it is even and its digits add up to a multiple of 3. Halve it, then divide by 3: 48 is 24, then 8.',
  7: 'There is no neat rule, so use the 7 times table backwards: if you know 7 x 8 = 56 then you know 56 divided by 7 is 8.',
  8: 'Halve, halve and halve again: 72 is 36, then 18, then 9.',
  9: 'A number divides by 9 exactly when its digits add up to 9 (or 18): 63 is 6 + 3 = 9. Then use the 9 times table backwards.',
  10: 'Take off the zero. 70 divided by 10 is 7; every answer here ends in a zero before you divide.',
  11: 'For 11 times 1 to 9 the answer is the digit twice, so 66 divided by 11 is 6. Then 110, 121 and 132 give 10, 11 and 12.',
  12: 'Divide by 4, then by 3 (or halve, then divide by 6): 84 divided by 4 is 21, and 21 divided by 3 is 7.',
};

function resourcePages(h) {
  const { layout, ctaBox, esc, rng, between, hash, SITE_URL } = h;
  const TIMES_LINKS = TABLES.map((n) => `<a href="times-table-${n}.html">${n}</a>`).join(' &middot; ');
  const DIVIDE_LINKS = TABLES.map((n) => `<a href="division-by-${n}.html">${n}</a>`).join(' &middot; ');

  const page = (file, title, description, body) => ({
    file: `resources/${file}`,
    html: layout({ title, description, canonical: `${SITE_URL}/resources/${file}`, depth: 1, body }),
  });

  // ---- multiplication chart ----
  function chart() {
    const nums = Array.from({ length: 12 }, (_, i) => i + 1);
    const head = `<tr><th scope="col">&times;</th>${nums.map((n) => `<th scope="col">${n}</th>`).join('')}</tr>`;
    const rows = nums
      .map((r) => `<tr><th scope="row">${r}</th>${nums.map((c) => `<td${r === c ? ' class="sq"' : ''}>${r * c}</td>`).join('')}</tr>`)
      .join('\n');
    const links = TABLES.map((n) => `<a href="times-table-${n}.html">${n}</a>`).join(' &middot; ');
    const body = `<div class="card">
<h1>Multiplication chart 1 to 12</h1>
<p>A free printable multiplication table from 1 x 1 to 12 x 12. Find a row and a column; the answer is where they meet. The shaded squares are the square numbers (1 x 1, 2 x 2 and so on). Print it landscape for the best fit.</p>
<table class="chart mchart">
<thead>${head}</thead>
<tbody>
${rows}
</tbody>
</table>
<h2>Practise one table at a time</h2>
<p>${links}</p>
</div>
${ctaBox('web-resources-chart')}`;
    return page('multiplication-chart.html', 'Printable Multiplication Chart 1 to 12 (Free)',
      'Free printable multiplication chart, 1 x 1 to 12 x 12, with square numbers shaded. Print it landscape and use it for times table practice.', body);
  }

  // ---- one times table ----
  function timesTable(n) {
    const facts = Array.from({ length: 12 }, (_, i) => i + 1);
    const random = rng(hash(`times-table:${n}`));
    // 12 multiplications (the table in a shuffled order, the table number first or second) then 12 divisions.
    const shuffle = (list) => {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = between(random, 0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };
    const order = shuffle(facts);
    const problems = order.map((k) => (between(random, 0, 1) ? { text: `${n} &times; ${k} =`, answer: n * k } : { text: `${k} &times; ${n} =`, answer: n * k }));
    shuffle(facts).forEach((k) => problems.push({ text: `${n * k} &divide; ${n} =`, answer: k }));

    const cell = (p, i, answer) => `<div><small>${i + 1}.</small>${answer ? p.answer : p.text}</div>`;
    const prev = TABLES[TABLES.indexOf(n) - 1];
    const next = TABLES[TABLES.indexOf(n) + 1];
    const body = `<div class="card">
<h1>${n} times table</h1>
<p><strong>Tip:</strong> ${esc(TIPS[n])}</p>
<div class="grid tt">
${facts.map((k) => `<div>${n} &times; ${k} = <strong>${n * k}</strong></div>`).join('\n')}
</div>
<h2>Practice sheet</h2>
<p class="noprint">Cover the table above and answer all 24, then check the key. Time it, and try to beat your time tomorrow.</p>
<div class="sheet-head"><span>Name: ____________________</span><span>Date: ____________</span><span>Score: ______ / ${problems.length}</span></div>
<div class="grid">
${problems.map((p, i) => cell(p, i, false)).join('\n')}
</div>
<div class="key">
<h2>Answer key</h2>
<div class="grid">
${problems.map((p, i) => cell(p, i, true)).join('\n')}
</div>
</div>
</div>
${ctaBox(`web-resources-times-${n}`)}
<p class="related">${prev ? `<a href="times-table-${prev}.html">${prev} times table</a> &middot; ` : ''}${next ? `<a href="times-table-${next}.html">${next} times table</a> &middot; ` : ''}<a href="division-by-${n}.html">Divide by ${n}</a> &middot; <a href="multiplication-chart.html">Multiplication chart</a> &middot; <a href="index.html">All resources</a></p>`;
    return page(`times-table-${n}.html`, `${n} Times Table: Chart, Tips and Free Practice Sheet`,
      `The ${n} times table up to ${n} x 12, a tip for remembering it, and a free printable practice sheet with multiplication and division questions and an answer key.`, body);
  }

  // ---- one division table ----
  function divisionTable(n) {
    const facts = Array.from({ length: 12 }, (_, i) => i + 1);
    const random = rng(hash(`divide-by:${n}`));
    const shuffle = (list) => {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = between(random, 0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };
    // 12 divisions in a shuffled order, then 12 "missing number" questions, which is the same fact seen from the times table.
    const problems = shuffle(facts).map((k) => ({ text: `${n * k} &divide; ${n} =`, answer: k }));
    shuffle(facts).forEach((k) => problems.push({ text: `${n} &times; ____ = ${n * k}`, answer: k }));

    const cell = (p, i, answer) => `<div><small>${i + 1}.</small>${answer ? p.answer : p.text}</div>`;
    const prev = TABLES[TABLES.indexOf(n) - 1];
    const next = TABLES[TABLES.indexOf(n) + 1];
    const body = `<div class="card">
<h1>Divide by ${n}: division facts</h1>
<p><strong>Tip:</strong> ${esc(DIVIDE_TIPS[n])}</p>
<div class="grid tt">
${facts.map((k) => `<div>${n * k} &divide; ${n} = <strong>${k}</strong></div>`).join('\n')}
</div>
<p class="noprint">Every division fact is a ${n} times table fact turned around: ${n} &times; 7 = ${n * 7}, so ${n * 7} &divide; ${n} = 7. If you know the <a href="times-table-${n}.html">${n} times table</a>, you know these.</p>
<h2>Practice sheet</h2>
<p class="noprint">Cover the facts above and answer all 24, then check the key. Time it, and try to beat your time tomorrow.</p>
<div class="sheet-head"><span>Name: ____________________</span><span>Date: ____________</span><span>Score: ______ / ${problems.length}</span></div>
<div class="grid">
${problems.map((p, i) => cell(p, i, false)).join('\n')}
</div>
<div class="key">
<h2>Answer key</h2>
<div class="grid">
${problems.map((p, i) => cell(p, i, true)).join('\n')}
</div>
</div>
</div>
${ctaBox(`web-resources-divide-${n}`)}
<p class="related">${prev ? `<a href="division-by-${prev}.html">Divide by ${prev}</a> &middot; ` : ''}${next ? `<a href="division-by-${next}.html">Divide by ${next}</a> &middot; ` : ''}<a href="times-table-${n}.html">${n} times table</a> &middot; <a href="index.html">All resources</a> &middot; <a href="../worksheets/division-1-12-1.html">Division worksheet</a></p>`;
    return page(`division-by-${n}.html`, `Divide by ${n}: Division Facts, Tips and Free Practice Sheet`,
      `Division facts for dividing by ${n} up to ${n * 12} divided by ${n}, a tip for remembering them, and a free printable practice sheet with an answer key.`, body);
  }

  // ---- a grid chart: multiplication 1 to 10, addition 0 to 12, and a blank multiplication chart to fill in ----
  function gridChart({ file, title, description, heading, intro, from, to, op, shade, blank, campaign }) {
    const nums = Array.from({ length: to - from + 1 }, (_, i) => i + from);
    const sign = op === 'add' ? '+' : '&times;';
    const value = (r, c) => (op === 'add' ? r + c : r * c);
    const head = `<tr><th scope="col">${sign}</th>${nums.map((n) => `<th scope="col">${n}</th>`).join('')}</tr>`;
    const rows = (show) =>
      nums
        .map((r) => `<tr><th scope="row">${r}</th>${nums.map((c) => `<td${shade(r, c) ? ' class="sq"' : ''}>${show ? value(r, c) : ''}</td>`).join('')}</tr>`)
        .join('\n');
    const table = (show, cls) => `<table class="chart ${cls}">\n<thead>${head}</thead>\n<tbody>\n${rows(show)}\n</tbody>\n</table>`;
    const body = `<div class="card">
<h1>${heading}</h1>
<p>${intro}</p>
${blank ? `<div class="sheet-head"><span>Name: ____________________</span><span>Date: ____________</span><span>Time: ____________</span></div>\n${table(false, 'mchart blank')}\n<div class="key">\n<h2>Answer key</h2>\n${table(true, 'mchart')}\n</div>` : table(true, 'mchart')}
<h2>More practice</h2>
<p>Times tables: ${TIMES_LINKS}</p>
<p>Dividing: ${DIVIDE_LINKS}</p>
</div>
${ctaBox(campaign)}`;
    return page(file, title, description, body);
  }

  const multiplicationChart10 = () =>
    gridChart({
      file: 'multiplication-chart-1-10.html', campaign: 'web-resources-chart-10',
      title: 'Printable Multiplication Chart 1 to 10 (Free)',
      description: 'Free printable multiplication chart, 1 x 1 to 10 x 10, with square numbers shaded. Print it and use it for times table practice.',
      heading: 'Multiplication chart 1 to 10',
      intro: 'A free printable multiplication table from 1 x 1 to 10 x 10, the size most classrooms start with. Find a row and a column; the answer is where they meet. The shaded squares are the square numbers. There is also a <a href="multiplication-chart.html">chart up to 12 x 12</a>.',
      from: 1, to: 10, op: 'mul', shade: (r, c) => r === c, blank: false,
    });

  const blankMultiplicationChart = () =>
    gridChart({
      file: 'blank-multiplication-chart.html', campaign: 'web-resources-chart-blank',
      title: 'Blank Multiplication Chart 1 to 12 (Free Printable, with Answer Key)',
      description: 'A free blank multiplication chart to fill in, 1 to 12, with an answer key on the second page. Time it and try to beat your own time.',
      heading: 'Blank multiplication chart 1 to 12',
      intro: 'Fill in every square, then check your work against the answer key on the next page when you print. Start with the tables you know best, and time yourself: the aim is to beat your own last time. The shaded squares are the square numbers.',
      from: 1, to: 12, op: 'mul', shade: (r, c) => r === c, blank: true,
    });

  const additionChart = () =>
    gridChart({
      file: 'addition-chart.html', campaign: 'web-resources-addition-chart',
      title: 'Printable Addition Chart 0 to 12 (Free)',
      description: 'Free printable addition chart, 0 + 0 to 12 + 12, with the doubles shaded. Print it for addition facts practice.',
      heading: 'Addition chart 0 to 12',
      intro: 'A free printable addition table from 0 + 0 to 12 + 12. Find a row and a column; the sum is where they meet. The shaded squares are the doubles (3 + 3, 7 + 7, and so on), which are a good place to start. For practice, see the <a href="../worksheets/addition-0-10-1.html">addition worksheets</a>.',
      from: 0, to: 12, op: 'add', shade: (r, c) => r === c, blank: false,
    });

  // ---- worksheet maker ----
  function maker() {
    const body = `<div class="card">
<h1>Make your own mad minute worksheet</h1>
<p class="noprint">Choose the operation and the range of numbers, then print. Every click makes a fresh sheet. Nothing you choose is sent anywhere; it all happens in your browser.</p>
<form id="maker" class="maker">
<label>Operation
<select name="op">
<option value="add">Addition</option>
<option value="sub">Subtraction</option>
<option value="mul">Multiplication</option>
<option value="div">Division</option>
<option value="mix">Mixed</option>
</select></label>
<label>Smallest number <input type="number" name="min" value="0" min="0" max="100"></label>
<label>Largest number <input type="number" name="max" value="12" min="0" max="100"></label>
<label>Problems <input type="number" name="count" value="100" min="10" max="100"></label>
<label class="check"><input type="checkbox" name="key" checked> Include answer key</label>
<button class="button" type="submit">Make a new sheet</button>
<button class="button secondary" type="button" id="print">Print</button>
</form>
<p class="noprint">Subtraction never gives a negative answer and division always comes out even, like the app. For division, the numbers are the facts you want to practise: 1 to 12 gives everything up to 12 x 12.</p>
<div id="sheet" aria-live="polite"><noscript><p>The worksheet maker needs JavaScript. The <a href="../worksheets/index.html">ready-made worksheets</a> work without it.</p></noscript></div>
</div>
${ctaBox('web-resources-maker')}`;
    const p = page('worksheet-maker.html', 'Free Math Worksheet Maker: Mad Minute Sheets for Any Numbers',
      'Make a printable mad minute worksheet with the operation and number range you choose: addition, subtraction, multiplication, division or mixed, with an answer key.', body);
    p.html = p.html.replace('</body>', '<script src="../maker.js"></script>\n</body>');
    return p;
  }

  // ---- progress tracker ----
  function tracker() {
    const rowsHtml = Array.from({ length: 20 }, () => '<tr><td></td><td></td><td></td><td></td><td></td></tr>').join('\n');
    const body = `<div class="card">
<h1>Mad minute progress tracker</h1>
<p class="noprint">Print this and fill in one row each time you do a mad minute. Seeing the score climb is the point: a child is only ever racing their own last score.</p>
<div class="sheet-head"><span>Name: ____________________</span><span>Goal: ______ correct in ______ minute(s)</span></div>
<table class="chart track">
<thead><tr><th scope="col">Date</th><th scope="col">Sheet</th><th scope="col">Time</th><th scope="col">Correct</th><th scope="col">Notes</th></tr></thead>
<tbody>
${rowsHtml}
</tbody>
</table>
</div>
${ctaBox('web-resources-tracker')}`;
    return page('progress-tracker.html', 'Printable Mad Minute Progress Tracker',
      'A free printable tracker for mad minute scores: date, sheet, time, number correct and notes, with a goal line.', body);
  }

  // ---- guide ----
  function guide() {
    const body = `<div class="card">
<h1>How to run a mad minute</h1>
<p>A mad minute is a short timed drill: answer as many arithmetic problems as you can in one minute. It builds fluency, meaning answering a fact without working it out, which frees up thinking for harder maths later. Here is a simple way to run one at home or in a classroom.</p>

<h2>Before you start</h2>
<ul>
<li>Pick a range the child can mostly answer. If they are stuck on most of it, step down to an easier sheet; the drill is for facts they nearly know.</li>
<li>Use a <a href="../worksheets/index.html">ready-made worksheet</a> or <a href="worksheet-maker.html">make one</a> for the exact numbers you want to practise.</li>
<li>Print the answer key on its own page so marking takes seconds.</li>
</ul>

<h2>Running it</h2>
<ol>
<li>Sheets face down, pencils ready. Say "go" and start the timer.</li>
<li>Work in order and skip anything that takes too long, then come back if there is time.</li>
<li>When the minute ends, pencils down. Mark together, and count the correct answers (not how far they got).</li>
<li>Write the score on the <a href="progress-tracker.html">progress tracker</a>.</li>
</ol>

<h2>Keeping it useful</h2>
<ul>
<li><strong>Compete against yesterday, not each other.</strong> Comparing children's scores turns a confidence builder into a source of dread.</li>
<li><strong>Little and often.</strong> A minute a day beats a long session once a week.</li>
<li><strong>Look at the misses.</strong> If the same facts keep going wrong, practise those alone with the <a href="multiplication-chart.html">chart</a> and a <a href="times-table-7.html">single times table page</a> before another full sheet.</li>
<li><strong>Move up when it is easy.</strong> When most of a sheet is right before time runs out, widen the range or add an operation.</li>
</ul>

<h2>Use the app for the same thing</h2>
<p>Math Mad Minute runs the drill on a phone or tablet, with a timer, an instant review of every answer, personal bests, and a times table coloured by the facts you know and the ones to practise.</p>
</div>
${ctaBox('web-resources-guide')}`;
    return page('how-to-run-a-mad-minute.html', 'How to Run a Mad Minute: A Simple Guide for Parents and Teachers',
      'How to run a mad minute drill: choosing the range, timing it, marking, tracking progress and keeping it encouraging.', body);
  }

  // ---- index ----
  function index() {
    const tables = TABLES.map((n) => `<a href="times-table-${n}.html">${n}</a>`).join(' &middot; ');
    const body = `<div class="card">
<h1>Free math resources</h1>
<ul class="links one">
<li><a href="worksheet-maker.html"><strong>Worksheet maker</strong></a>: choose the operation and numbers, print a fresh sheet with a key.</li>
<li><a href="multiplication-chart.html"><strong>Multiplication chart 1 to 12</strong></a>: printable, square numbers shaded.</li>
<li><a href="progress-tracker.html"><strong>Progress tracker</strong></a>: record each mad minute score.</li>
<li><a href="how-to-run-a-mad-minute.html"><strong>How to run a mad minute</strong></a>: a short guide for parents and teachers.</li>
<li><a href="../worksheets/index.html"><strong>Ready-made worksheets</strong></a>: 30 sheets with answer keys.</li>
</ul>
<h2>Charts</h2>
<ul class="links one">
<li><a href="multiplication-chart-1-10.html">Multiplication chart 1 to 10</a></li>
<li><a href="blank-multiplication-chart.html">Blank multiplication chart</a> to fill in, with an answer key</li>
<li><a href="addition-chart.html">Addition chart 0 to 12</a></li>
</ul>
<h2>Times tables</h2>
<p>A tip, the full table and a practice sheet with an answer key: ${tables}</p>
<h2>Division</h2>
<p>The division facts for each number, with a tip and a practice sheet: ${DIVIDE_LINKS}</p>
</div>
${ctaBox('web-resources-index')}`;
    return page('index.html', 'Free Math Resources: Worksheets, Multiplication Chart and Times Tables | Math Mad Minute',
      'Free printable math resources: a worksheet maker, multiplication chart, times table practice sheets, a progress tracker and a guide to running a mad minute.', body);
  }

  return [index(), maker(), chart(), multiplicationChart10(), blankMultiplicationChart(), additionChart(), tracker(), guide(), ...TABLES.map(timesTable), ...TABLES.map(divisionTable)];
}

module.exports = { resourcePages, TABLES, TIPS, DIVIDE_TIPS };
