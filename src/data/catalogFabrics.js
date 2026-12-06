const samplesByProduct = {
  "sheer-elegance": [
    [
      "white",
      "Serenade Screen Clark · White"
    ],
    [
      "lino",
      "Serenade Screen Clark · Lino"
    ],
    [
      "taupe",
      "Serenade Screen Clark · Taupe"
    ]
  ],
  "onda-serena": [
    [
      "velo-coral-white",
      "Velo Coral · White"
    ],
    [
      "traslucente-reverso-ivory",
      "Trasluz Reverso · Ivory"
    ],
    [
      "blackout-felice-white",
      "Blackout Felice · White"
    ],
    [
      "blackout-felice-sand",
      "Blackout Felice · Sand"
    ],
    [
      "traslucente-reverso-white",
      "Trasluz Reverso · White"
    ],
    [
      "traslucente-reverso-grey",
      "Trasluz Reverso · Grey"
    ],
    [
      "traslucente-reverso-taupe",
      "Trasluz Reverso · Taupe"
    ],
    [
      "blackout-felice-brown",
      "Blackout Felice · Brown"
    ],
    [
      "blackout-felice-grey",
      "Blackout Felice · Grey"
    ],
    [
      "blackout-felice-taupe",
      "Blackout Felice · Taupe"
    ]
  ],
  "vertesse": [
    [
      "bisou-white",
      "Bisou · White"
    ],
    [
      "regular-ivory",
      "Regular · Ivory"
    ],
    [
      "soft-sand",
      "Soft · Sand"
    ],
    [
      "soft-grey",
      "Soft · Grey"
    ],
    [
      "soft-luxury-luxury-sand",
      "Soft Luxury · Luxury Sand"
    ]
  ],
  "enrollable-blackout": [
    [
      "matte-3-white",
      "Blackout Matte 3 · Blanco / Reverso Blanco"
    ]
  ]
};

export function officialSwatch(productId, variantId) {
  if (!samplesByProduct[productId]?.some(([id]) => id === variantId)) return undefined;
  return "/assets/catalog-fabrics/v1/" + productId + "/" + variantId + ".webp";
}

export function featuredCatalogFabrics(productId) {
  return (samplesByProduct[productId] || []).slice(0, 4).map(([id, label]) => ({
    id, label, src: officialSwatch(productId, id),
  }));
}
