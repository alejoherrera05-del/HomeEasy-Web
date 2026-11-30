import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { products } from "../src/data/products.js";
import { getProductMetadata, mergeProductStructuredData, productStructuredData, restoreHomeMetadata, syncProductMetadata } from "../src/productMetadata.js";

function metadataDocument(html) {
  const elements = [];
  const documentLike = {
    title: html.match(/<title>(.*?)<\/title>/s)[1],
    head: {
      querySelector(selector) {
        const [, tag, attribute, value] = selector.match(/^(\w+)\[([^=]+)="([^"]+)"\]$/);
        return elements.find((element) => element.tag === tag && element.getAttribute(attribute) === value) || null;
      },
      append(element) { elements.push(element); },
    },
    createElement(tag) {
      const attributes = new Map();
      return {
        tag, textContent: "", attributes,
        setAttribute(key, value) { attributes.set(key, String(value)); },
        getAttribute(key) { return attributes.get(key) ?? null; },
        remove() { elements.splice(elements.indexOf(this), 1); },
      };
    },
    snapshot() {
      return {
        title: this.title,
        elements: elements.map((element) => JSON.stringify({
          tag: element.tag, attributes: [...element.attributes].sort(), text: element.textContent,
        })).sort(),
      };
    },
  };
  for (const match of html.matchAll(/<(meta|link)\b([^>]+)>/g)) {
    const element = documentLike.createElement(match[1]);
    for (const [, key, value] of match[2].matchAll(/([\w:-]+)="([^"]*)"/g)) element.setAttribute(key, value);
    documentLike.head.append(element);
  }
  const schema = documentLike.createElement("script");
  schema.setAttribute("type", "application/ld+json");
  schema.textContent = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  documentLike.head.append(schema);
  return documentLike;
}

test("each product uses its own public canonical and source photograph", () => {
  const canonicals = products.map((product) => {
    const metadata = getProductMetadata(product);
    assert.equal(metadata.canonical, `https://homeeasy.com.co/productos/${product.id}/`);
    assert.equal(metadata.title, `${product.name} en Popayán | HomeEasy`);
    assert.ok(metadata.description.startsWith(product.short));
    assert.ok(product.media.some((item) => item.src === metadata.social.src));
    const graph = productStructuredData(product)["@graph"];
    const item = graph.find((node) => node["@type"] === "Product");
    const page = graph.find((node) => node["@type"] === "WebPage");
    assert.equal(item.url, metadata.canonical);
    assert.equal(page.mainEntity["@id"], item["@id"]);
    assert.equal(item.image[0], `https://homeeasy.com.co${metadata.primary.src}`);
    return metadata.canonical;
  });
  assert.equal(new Set(canonicals).size, 12);
});

test("vertical primary photos have deliberately selected landscape sharing photos", () => {
  for (const [id, ending] of [
    ["vertesse", "vertesse-study-official.jpg"],
    ["onda-serena", "onda-serena-2-p16.jpg"],
  ]) {
    const metadata = getProductMetadata(products.find((product) => product.id === id));
    assert.ok(metadata.image.endsWith(ending));
    assert.notEqual(metadata.social.src, metadata.primary.src);
  }
});

test("switching a route replaces stale product metadata but retains business identity", () => {
  const business = { "@type": ["LocalBusiness", "HomeGoodsStore"], "@id": "https://homeeasy.com.co/#negocio", name: "HomeEasy" };
  const website = { "@type": "WebSite", "@id": "https://homeeasy.com.co/#website", name: "HomeEasy" };
  let current = { "@graph": [business, website, ...productStructuredData(products[0])["@graph"]] };
  for (const product of products.slice(1)) current = mergeProductStructuredData(current, product);
  const graph = current["@graph"];
  assert.equal(graph.length, 5);
  assert.deepEqual(graph.slice(0, 2), [business, website]);
  assert.equal(graph.filter((node) => node["@type"] === "Product").length, 1);
  assert.equal(graph.find((node) => node["@type"] === "Product").name, products.at(-1).name);
  assert.ok(!JSON.stringify(graph).includes("/productos/sheer-elegance/"));
});

test("returning to home restores the original title, image dimensions, social fields and schema", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const documentLike = metadataDocument(html);
  // A property absent from a future home template must not be left behind by
  // product navigation. Other fields, including dimensions, must be restored.
  documentLike.head.querySelector('meta[property="og:image:type"]').remove();
  const before = documentLike.snapshot();
  syncProductMetadata(products[1], documentLike);
  assert.equal(documentLike.title, "Sheer Vertesse en Popayán | HomeEasy");
  assert.equal(documentLike.head.querySelector('meta[property="og:image:width"]'), null);
  assert.equal(restoreHomeMetadata(documentLike), true);
  assert.deepEqual(documentLike.snapshot(), before);
  syncProductMetadata(products[4], documentLike);
  assert.equal(restoreHomeMetadata(documentLike), true);
  assert.deepEqual(documentLike.snapshot(), before);
});

test("a direct product document is never remembered as the home page", async () => {
  const html = await readFile(new URL("../productos/vertesse/index.html", import.meta.url), "utf8");
  const documentLike = metadataDocument(html);
  syncProductMetadata(products[4], documentLike);
  assert.equal(restoreHomeMetadata(documentLike), false);
  assert.equal(documentLike.title, "Onda Serena en Popayán | HomeEasy");
});
