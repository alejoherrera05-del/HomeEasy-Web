import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { getCatalogProductId, productPath, replaceCatalogProductUrl } from "../src/productRouting.js";
import { products } from "../src/data/products.js";
import { getProductMetadata } from "../src/productMetadata.js";

const PUBLIC_ORIGIN = "https://homeeasy.com.co";
const PRODUCT_IDS = [
  "sheer-elegance",
  "vertesse",
  "enrollable-screen",
  "enrollable-blackout",
  "onda-serena",
  "panel-japones",
  "honeycell",
  "romana",
  "vertical",
  "viewtex",
  "classic-50",
  "mini-micro",
];
const requireBuiltArtifact = process.env.HOMEEASY_REQUIRE_DIST === "1";

const read = (relativePath) => readFile(new URL(`../${relativePath}`, import.meta.url), "utf8");
const readBinary = (relativePath) => readFile(new URL(`../${relativePath}`, import.meta.url));

function metaContent(html, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`<meta\\s+(?:property|name)="${escaped}"\\s+content="([^"]+)"\\s*\\/?>`));
  assert.ok(match, `Missing metadata field: ${property}`);
  return match[1];
}

function canonicalHref(html) {
  const match = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"\s*\/?>/);
  assert.ok(match, "Missing canonical link");
  return match[1];
}

function jpegDimensions(buffer) {
  assert.equal(buffer[0], 0xff, "Expected a JPEG signature");
  assert.equal(buffer[1], 0xd8, "Expected a JPEG signature");
  const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset + 8 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    const segmentLength = buffer.readUInt16BE(offset + 2);
    if (frameMarkers.has(marker)) {
      return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
    }
    assert.ok(segmentLength >= 2, "Invalid JPEG segment");
    offset += segmentLength + 2;
  }
  throw new Error("JPEG dimensions not found");
}

test("the home share card uses the real brand system and only verified service facts", async () => {
  const [html, source, socialImage] = await Promise.all([
    read("index.html"),
    read("public/assets/og-homeeasy-popayan-source.svg"),
    readBinary("public/assets/pentagrama/sheer-elegance-room-official.jpg"),
  ]);

  assert.equal(metaContent(html, "og:image"), `${PUBLIC_ORIGIN}/assets/pentagrama/sheer-elegance-room-official.jpg`);
  assert.equal(metaContent(html, "og:image:type"), "image/jpeg");
  assert.equal(metaContent(html, "og:image:width"), "1299");
  assert.equal(metaContent(html, "og:image:height"), "731");
  assert.deepEqual(jpegDimensions(socialImage), { width: 1299, height: 731 });
  assert.match(source, /#B2566C/i);
  assert.match(source, /#B48745/i);
  assert.match(source, /hommy-hero-approved\.png/);
  assert.match(source, /Visita sin costo/);
  assert.match(source, /Medición, fabricación/);
  assert.match(source, /\+57 333 431 9374/);
  assert.match(source, /Transversal 9 # 6N-26/);
  assert.match(source, /font-weight="400"/);
  assert.match(source, /font-size="54"/);
  assert.doesNotMatch(source, /font-size="(?:9|10|11|12|13)(?:\.|\")/);
  assert.doesNotMatch(source, /número 1|la mejor|líder|transforma tu espacio/iu);
});

test("all twelve systems keep product metadata while loading the existing catalogue", async () => {
  const sitemap = await read("public/sitemap.xml");

  for (const productId of PRODUCT_IDS) {
    const [html, socialSource, socialImage] = await Promise.all([
      read(`productos/${productId}/index.html`),
      read(`public/assets/og-products/${productId}.svg`),
      readBinary(`public/assets/og-products/${productId}.jpg`),
    ]);
    const canonical = `${PUBLIC_ORIGIN}/productos/${productId}/`;
    const photoPath = html.match(/<link rel="preload" href="(\/assets\/catalog-photos\/homeeasy\/featured\/[^"]+)" as="image"/)?.[1];
    assert.ok(photoPath, `Missing primary photograph for ${productId}`);
    const primaryUrl = `${PUBLIC_ORIGIN}${photoPath}`;
    const socialUrl = metaContent(html, "og:image");
    const socialPath = new URL(socialUrl).pathname;
    const productPhotograph = await readBinary(`public${socialPath}`);
    const dimensions = jpegDimensions(productPhotograph);
    assert.ok(dimensions.width / dimensions.height >= 1.4, "Portrait social preview for " + productId);
    assert.equal(socialPath, "/assets/og-products/" + productId + ".jpg");

    assert.equal(canonicalHref(html), canonical);
    assert.equal(metaContent(html, "og:url"), canonical);
    assert.equal(metaContent(html, "og:image"), socialUrl);
    assert.equal(metaContent(html, "og:image:secure_url"), socialUrl);
    assert.equal(metaContent(html, "og:image:type"), "image/jpeg");
    assert.equal(Number(metaContent(html, "og:image:width")), dimensions.width);
    assert.equal(Number(metaContent(html, "og:image:height")), dimensions.height);
    assert.ok(metaContent(html, "og:image:alt").length > 20);
    assert.match(html, /"@type": "WebPage"/);
    assert.match(html, /"primaryImageOfPage"/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const productPage = schema["@graph"].find((node) => node["@type"] === "WebPage");
    assert.equal(productPage?.mainEntity?.["@id"], `${canonical}#producto`);
    assert.equal(productPage?.primaryImageOfPage?.url, primaryUrl);
    assert.equal(metaContent(html, "twitter:image"), socialUrl);
    assert.match(html, new RegExp(`data-catalog-product="${productId}"`));
    assert.match(html, /<main class="product-prerender">/);
    assert.match(html, new RegExp(`<h1>.+ en Popayán<\\/h1>`));
    assert.match(html, /Cotizar [^<]+ por WhatsApp/);
    assert.match(html, /<img class="product-prerender__photo"/);
    assert.match(html, /<figcaption>Visualización HomeEasy<\/figcaption>/);
    assert.match(html, /<script type="module" src="\/src\/main\.jsx"><\/script>/);
    assert.doesNotMatch(html, /product-hero|product-specification|Ver ficha completa|Compartir ficha/);
    assert.match(sitemap, new RegExp(`<loc>${canonical.replaceAll("/", "\\/")}<\\/loc>`));

    assert.ok(socialSource.includes(photoPath), "The branded source should include the active HomeEasy cover");
    assert.match(socialSource, /Visita sin costo · Medición · Instalación/);
    assert.match(socialSource, /#B2566C/i);
    assert.doesNotMatch(socialSource, /#8E3E52/i);
    assert.match(socialSource, /fill="#F2F3F4" fill-opacity="\.98"/);
    assert.match(socialSource, /font-weight="400"/);
    assert.match(socialSource, /font-size="22"/);
    assert.doesNotMatch(socialSource, /font-size="(?:9|10|11|12|13)(?:\.|\")/);
    assert.doesNotMatch(socialSource, /número 1|la mejor|líder/iu);
    assert.deepEqual(jpegDimensions(socialImage), { width: 1200, height: 630 });
  }
});

test("the catalogue preserves all public product-link identities", () => {
  assert.deepEqual(products.map((product) => product.id), PRODUCT_IDS);
  for (const product of products) {
    assert.equal(getProductMetadata(product).canonical, `${PUBLIC_ORIGIN}${productPath(product.id)}`);
  }
});

test("product routing selects and rewrites catalogue URLs without navigation", () => {
  assert.equal(productPath("sheer-elegance"), "/productos/sheer-elegance/");
  assert.equal(
    getCatalogProductId({ pathname: "/productos/honeycell/", search: "" }, PRODUCT_IDS),
    "honeycell",
  );
  assert.equal(
    getCatalogProductId({ pathname: "/", search: "?producto=romana" }, PRODUCT_IDS),
    "romana",
  );
  assert.equal(getCatalogProductId({ pathname: "/productos/no-existe/", search: "" }, PRODUCT_IDS), null);

  let replacedUrl = null;
  const fakeWindow = {
    location: {
      href: "https://homeeasy.com.co/?producto=romana#productos",
      pathname: "/",
      search: "?producto=romana",
      hash: "#productos",
    },
    history: {
      state: null,
      replaceState: (_state, _title, url) => { replacedUrl = url; },
    },
  };
  replaceCatalogProductUrl(fakeWindow, "romana");
  assert.equal(replacedUrl, "/productos/romana/");
});

test("the production build preserves every shareable product route", { skip: !requireBuiltArtifact }, async () => {
  for (const productId of PRODUCT_IDS) {
    const htmlPath = `dist/client/productos/${productId}/index.html`;
    const socialImagePath = `dist/client/assets/og-products/${productId}.jpg`;
    const [html, socialImage] = await Promise.all([read(htmlPath), readBinary(socialImagePath)]);
    assert.equal(canonicalHref(html), `${PUBLIC_ORIGIN}/productos/${productId}/`);
    assert.match(html, new RegExp(`data-catalog-product="${productId}"`));
    assert.match(html, /<main class="product-prerender">/);
    assert.match(html, /<h1>.+ en Popayán<\/h1>/);
    assert.doesNotMatch(html, /product-hero|product-specification|Ver ficha completa/);
    assert.deepEqual(jpegDimensions(socialImage), { width: 1200, height: 630 });
  }
  await access(new URL("../dist/client/index.html", import.meta.url));
});
