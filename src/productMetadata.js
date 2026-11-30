// Shared by the static product generator and client-side catalogue navigation.
// All public metadata stays on the production origin, including in previews.
export const PUBLIC_ORIGIN = "https://homeeasy.com.co";

export const PRODUCT_SHARE_PHOTOS = {
  vertesse: "/assets/pentagrama/vertesse-study-official.jpg",
  "onda-serena": "/assets/pentagrama/onda-serena-2-p16.jpg",
};

const homeMetadataSnapshots = new WeakMap();
const managedMetadata = [
  ["link", "rel", "canonical"], ["link", "rel", "image_src"],
  ["meta", "name", "description"],
  ...["type", "site_name", "locale", "title", "description", "url", "image", "image:secure_url", "image:type", "image:alt", "image:width", "image:height"]
    .map((key) => ["meta", "property", `og:${key}`]),
  ...["card", "title", "description", "image", "image:alt"]
    .map((key) => ["meta", "name", `twitter:${key}`]),
];

function rememberHomeMetadata(documentLike) {
  if (homeMetadataSnapshots.has(documentLike)) return;
  if (documentLike.head.querySelector('link[rel="canonical"]')?.getAttribute("href") !== `${PUBLIC_ORIGIN}/`) return;
  homeMetadataSnapshots.set(documentLike, {
    title: documentLike.title,
    fields: managedMetadata.map(([tag, attribute, key]) => {
      const valueAttribute = tag === "link" ? "href" : "content";
      const element = documentLike.head.querySelector(`${tag}[${attribute}="${key}"]`);
      return { tag, attribute, key, valueAttribute, value: element?.getAttribute(valueAttribute) ?? null };
    }),
    schema: documentLike.head.querySelector('script[type="application/ld+json"]')?.textContent ?? null,
  });
}

export function restoreHomeMetadata(documentLike = globalThis.document) {
  const snapshot = documentLike && homeMetadataSnapshots.get(documentLike);
  if (!snapshot) return false;
  documentLike.title = snapshot.title;
  for (const { tag, attribute, key, valueAttribute, value } of snapshot.fields) {
    let element = documentLike.head.querySelector(`${tag}[${attribute}="${key}"]`);
    if (value === null) { element?.remove(); continue; }
    if (!element) {
      element = documentLike.createElement(tag);
      element.setAttribute(attribute, key);
      documentLike.head.append(element);
    }
    element.setAttribute(valueAttribute, value);
  }
  const schema = documentLike.head.querySelector('script[type="application/ld+json"]');
  if (snapshot.schema === null) schema?.remove();
  else if (schema) schema.textContent = snapshot.schema;
  return true;
}

export function getProductMetadata(product) {
  if (!product?.id || !product?.name) throw new TypeError("A valid catalogue product is required");
  const primary = product.media.find((item) => item.type === "image");
  if (!primary) throw new TypeError(`Product ${product.id} has no photograph`);
  const socialPath = PRODUCT_SHARE_PHOTOS[product.id];
  const social = socialPath
    ? product.media.find((item) => item.type === "image" && item.src === socialPath)
    : primary;
  if (!social) throw new TypeError(`Unknown social photograph for ${product.id}`);

  return {
    canonical: `${PUBLIC_ORIGIN}/productos/${encodeURIComponent(product.id)}/`,
    title: `${product.name} en Popayán | HomeEasy`,
    description: `${product.short} Conoce materiales, accionamiento y usos con HomeEasy en Popayán.`,
    primary,
    social,
    image: `${PUBLIC_ORIGIN}${social.src}`,
    imageType: social.src.endsWith(".png") ? "image/png" : social.src.endsWith(".webp") ? "image/webp" : "image/jpeg",
  };
}

export function productStructuredData(product, imageDimensions) {
  const { canonical, title, primary } = getProductMetadata(product);
  const primaryUrl = `${PUBLIC_ORIGIN}${primary.src}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${canonical}#producto`,
        name: product.name,
        description: product.short,
        image: [primaryUrl],
        category: "Persianas y cortinas",
        url: canonical,
        brand: { "@type": "Brand", name: "Pentagrama" },
        additionalProperty: [
          { "@type": "PropertyValue", name: "Ideal para", value: product.ideal },
          { "@type": "PropertyValue", name: "Materiales", value: product.material },
          { "@type": "PropertyValue", name: "Accionamiento", value: product.control },
          { "@type": "PropertyValue", name: "Sistema", value: product.system },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#pagina`,
        url: canonical,
        name: title,
        description: product.short,
        inLanguage: "es-CO",
        isPartOf: { "@id": `${PUBLIC_ORIGIN}/#website` },
        mainEntity: { "@id": `${canonical}#producto` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: primaryUrl,
          ...(imageDimensions || {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "HomeEasy", item: `${PUBLIC_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Persianas en Popayán", item: `${PUBLIC_ORIGIN}/persianas-popayan/` },
          { "@type": "ListItem", position: 3, name: product.name, item: canonical },
        ],
      },
    ],
  };
}

export function mergeProductStructuredData(existing, product) {
  const nodes = existing?.["@graph"] || (existing ? [existing] : []);
  // Keep the business/site identity; replace the old route instead of accumulating
  // several Products, WebPages or breadcrumb trails after catalogue navigation.
  const identityNodes = nodes.filter((node) => {
    const types = Array.isArray(node?.["@type"]) ? node["@type"] : [node?.["@type"]];
    return types.some((type) => ["LocalBusiness", "HomeGoodsStore", "WebSite"].includes(type));
  });
  const next = productStructuredData(product);
  return { ...next, "@graph": [...identityNodes, ...next["@graph"]] };
}

export function syncProductMetadata(product, documentLike = globalThis.document) {
  const metadata = getProductMetadata(product);
  if (!documentLike?.head) return metadata;
  rememberHomeMetadata(documentLike);

  const update = (tag, attribute, key, value) => {
    let element = documentLike.head.querySelector(`${tag}[${attribute}="${key}"]`);
    if (!element) {
      element = documentLike.createElement(tag);
      element.setAttribute(attribute, key);
      documentLike.head.append(element);
    }
    element.setAttribute(tag === "link" ? "href" : "content", value);
  };

  documentLike.title = metadata.title;
  update("link", "rel", "canonical", metadata.canonical);
  update("link", "rel", "image_src", `${PUBLIC_ORIGIN}${metadata.primary.src}`);
  update("meta", "name", "description", metadata.description);
  for (const [key, value] of Object.entries({
    "og:type": "product", "og:site_name": "HomeEasy", "og:locale": "es_CO",
    "og:title": metadata.title, "og:description": metadata.description,
    "og:url": metadata.canonical, "og:image": metadata.image,
    "og:image:secure_url": metadata.image, "og:image:type": metadata.imageType,
    "og:image:alt": metadata.social.alt,
  })) update("meta", "property", key, value);
  for (const [key, value] of Object.entries({
    "twitter:card": "summary_large_image", "twitter:title": metadata.title,
    "twitter:description": metadata.description, "twitter:image": metadata.image,
    "twitter:image:alt": metadata.social.alt,
  })) update("meta", "name", key, value);

  // Static HTML has verified image dimensions. During SPA navigation, omit them
  // rather than retain the previous photograph's dimensions.
  documentLike.head.querySelector('meta[property="og:image:width"]')?.remove();
  documentLike.head.querySelector('meta[property="og:image:height"]')?.remove();
  let schema = documentLike.head.querySelector('script[type="application/ld+json"]');
  let existing = null;
  if (schema) {
    try { existing = JSON.parse(schema.textContent); } catch { /* Replace invalid route metadata. */ }
  } else {
    schema = documentLike.createElement("script");
    schema.setAttribute("type", "application/ld+json");
    documentLike.head.append(schema);
  }
  schema.textContent = JSON.stringify(mergeProductStructuredData(existing, product)).replaceAll("<", "\\u003c");
  return metadata;
}
