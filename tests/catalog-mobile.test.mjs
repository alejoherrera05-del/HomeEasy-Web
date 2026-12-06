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

test("the catalogue shows several HomeEasy views per family with readable captions", async () => {
  const { catalogPhotos } = await import("../src/data/catalogPhotos.js");
  const styles = await read("src/styles/catalog.css");
  assert.deepEqual(Object.keys(catalogPhotos), products.map((product) => product.id));
  for (const photos of Object.values(catalogPhotos)) {
    assert.ok(photos.length >= 3);
    assert.ok(photos.every(({ alt, label, widths }) => alt.length > 15 && label && widths.length));
  }
  assert.match(styles, /\.product-photo-selector button(?:,\s*\.product-model-thumbnail)?\s*\{[^}]*font-size:\s*15px/);
  assert.match(styles, /\.product-specs dt\s*\{[^}]*font-size:\s*16px/);
  assert.match(styles, /\.catalog-entry-heading h2\s*\{[^}]*color:\s*var\(--ink\)/);
});
