#!/usr/bin/env node
// Checks that the price table written into the cost calculator page matches
// the calculator's model. Run after changing prices: node tools/check-cost-page.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");

const sandbox = { window: {}, document: { getElementById: () => null } };
vm.runInNewContext(read("cleaning-calculator.js"), sandbox);

const cells = [...read("gutter-cleaning-cost-calculator.html")
  .matchAll(/data-size="(\w+)" data-stories="(\d)">([^<]+)</g)];
let wrong = 0;
for (const [, size, stories, written] of cells) {
  const now = sandbox.window.cleanflowTypicalRange(size, stories);
  if (now !== written) { wrong++; console.log(`${size}, ${stories} story: page says ${written}, calculator says ${now}`); }
}
if (cells.length !== 6) { wrong++; console.log(`expected 6 prices, found ${cells.length}`); }

// The written answers quote prices too. Every figure in them must still be the
// $150 starting price, the $200 in the question, or an end of a table range.
const page = read("gutter-cleaning-cost-calculator.html");
const ranges = [...cells].map(([, size, stories]) =>
  sandbox.window.cleanflowTypicalRange(size, stories).split("–").map(v => Number(v.replace(/\D/g, ""))));
const known = new Set([150, 200, ...ranges.flat()]);
const faq = page.match(/<details class="cost-faq">.*?<\/details>/gs) || [];
for (const item of faq) {
  for (const [, figure] of item.matchAll(/\$([\d,]+)/g)) {
    if (!known.has(Number(figure.replace(/,/g, "")))) { wrong++; console.log(`FAQ quotes $${figure}, which the calculator no longer shows`); }
  }
}
// "$200 falls inside every range except the large two-story home."
const outside = [...cells].filter((cell, i) => ranges[i][0] > 200 || ranges[i][1] < 200).map(c => c[1] + "-" + c[2]);
if (outside.join() !== "large-2") { wrong++; console.log("The $200 answer is out of date: review it."); }
console.log(wrong ? "Page prices are out of date." : "Page prices match the calculator.");
process.exit(wrong ? 1 : 0);
