# Counting visits to the website

The Math Mad Minute website (`docs/`, GitHub Pages) counts visitors with [GoatCounter](https://www.goatcounter.com). It is for the website only; the app has no analytics and never contacts GoatCounter.

What it does and does not do: GoatCounter sets no cookies and does not store the visitor's IP address. It records the page, where the visit came from (for example Google), the browser, screen size and country. You see totals only. It ignores visits from local addresses (localhost, a file, a private network). The privacy policy says so (section "Website visits"). Hosted GoatCounter is free for non-commercial use.

## Where to look

All the GitHub Pages sites share one GoatCounter site (domain `bsav0016.github.io`, dashboard `https://bsav0016.goatcounter.com`). They differ only by path, so type `/MadMinute/` into **Filter paths** in the dashboard to see this site on its own.

## How it is added

Unlike the other sites, this one is published straight from the `docs/` folder with no build step, so the counter is part of the generated pages: `scripts/build-worksheets.js` puts the one `<script>` tag (`COUNTER`) into the head of every page it writes, and a test checks that every generated page has it exactly once. The policy page (`docs/privacy.md`) is not counted.

To turn it off, remove `COUNTER` from the page template in `scripts/build-worksheets.js`, run `node scripts/build-worksheets.js`, and remove the "Website visits" section from `docs/privacy.md`.

To leave yourself out of the numbers, open the site once with `#toggle-goatcounter` added to the address; that sets a flag in your browser. If an ad blocker blocks GoatCounter (`gc.zgo.at`), that visitor is not counted, so the numbers are a floor.
