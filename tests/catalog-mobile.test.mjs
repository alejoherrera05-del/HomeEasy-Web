import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getAdjacentProductId } from "../src/components/catalogNavigation.js";
import { products } from "../src/data/products.js";
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("catalogue and browser regression suites are required by the shared quality workflow", async () => {
  const packageJson = JSON.parse(await read("package.json"));
  const ci = await read(".github/workflows/ci.yml");
  assert.equal(packageJson.scripts["test:unit"], "node --test tests/*.test.mjs");
  assert.match(ci, /pnpm run test:unit/);
  assert.match(ci, /pnpm run test:browser/);
});

test("arrows wrap only within each real filtered product set", () => {
  for (const filter of ["todos", "luz", "oscuridad", "grandes", "decorar", "termico"]) {
    const items = filter === "todos" ? products : products.filter((item) => item.filters.includes(filter));
    assert.ok(items.length > 0, filter);
    assert.equal(getAdjacentProductId(items, items[0].id, -1), items.at(-1).id);
    assert.equal(getAdjacentProductId(items, items.at(-1).id, 1), items[0].id);
    for (const item of items) assert.ok(items.some((candidate) => candidate.id === getAdjacentProductId(items, item.id, 1)));
  }
  assert.equal(getAdjacentProductId([{ id: "only" }], "only", 1), "only");
  assert.equal(getAdjacentProductId([], "none", 1), null);
});

test("all catalogue products have unique identifiers, photography and informative thumbnail labels", () => {
  const ids = new Set();
  for (const product of products) {
    assert.ok(!ids.has(product.id)); ids.add(product.id);
    assert.ok(product.media.some((item) => item.type === "image"));
    for (const item of product.media) {
      assert.ok(item.label?.trim(), product.id);
      if (item.type === "image") assert.ok(item.alt.length > 15, `${product.id}: ${item.src}`);
      else assert.ok(item.title && item.duration, product.id);
    }
  }
  assert.equal(ids.size, 12);
});

test("the mobile selector keeps a native labelled dialog and the selected product announcement", async () => {
  const source = await read("src/components/Products.jsx");
  assert.match(source, /<dialog[\s\S]*?id="catalog-product-picker"/);
  assert.match(source, /aria-labelledby="catalog-product-picker-title"/);
  assert.match(source, /aria-haspopup="dialog"/);
  assert.match(source, /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(source, /className="visually-hidden">\{selected\.name\},/);
  assert.doesNotMatch(source, /className="product-explorer" aria-live=/);
});

test("the catalogue uses consolidated styles with legible labels and full-opacity thumbnails", async () => {
  const [main, styles] = await Promise.all([read("src/main.jsx"), read("src/styles/catalog.css")]);
  assert.match(main, /styles\/catalog\.css/);
  assert.doesNotMatch(main, /catalog-flow-v|editorial-catalog-v|customerCopyV/);
  assert.match(styles, /\.catalog-list\s*\{\s*display:\s*none/);
  assert.match(styles, /\.media-thumbnails button\s*\{[^}]*flex:\s*0 0 100px/);
  assert.match(styles, /\.media-thumbnails button\s*\{[^}]*opacity:\s*1/);
  assert.match(styles, /\.media-thumbnails button > span:last-child\s*\{[^}]*font-size:\s*12px/);
  assert.match(styles, /\.product-specs dt\s*\{[^}]*font-size:\s*13px/);
  assert.match(styles, /\.product-filters button\s*\{[^}]*min-height:\s*48px/);
  assert.doesNotMatch(styles, /catalog-entry-heading[^}]*opacity:\s*0/);
});
