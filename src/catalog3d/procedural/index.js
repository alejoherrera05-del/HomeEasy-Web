import { officialSwatch } from "../../data/catalogFabrics.js";

const resourceRoot = "/assets/catalog3d/v1/";

const verticalPositions = [
  { id: "closed", label: "Lamas cerradas" },
  { id: "tilted", label: "Giro parcial" },
  { id: "edge", label: "Lamas de canto" },
  { id: "half", label: "Recogida parcial" },
  { id: "open", label: "Recogida completa" },
];

const liftPositions = [
  { id: "closed", label: "Bajada" },
  { id: "quarter", label: "Elevación inicial" },
  { id: "half", label: "A media altura" },
  { id: "three-quarter", label: "Elevación avanzada" },
  { id: "open", label: "Subida" },
];

const tretto5 = [
  ["white-sand", "White Sand"],
  ["white", "White"],
  ["white-grey", "White Grey"],
  ["white-black", "White Black"],
  ["ebony", "Ebony"],
];

const viewtexSamples = [
  ["roble", "Roble", "#786e63", "#7b695c"],
  ["snow-white", "Snow White", "#f0eff2", "#f0eff2"],
  ["taupe", "Taupe", "#c4b3a2", "#c4b3a2"],
  ["linen-olive", "Linen · Olive", "#211d1d", "#635d49"],
  ["night-pecan", "Night · Pecan", "#735a52", "#65402f"],
];

function product(kind, {
  reference, samples, positions, initialPosition = "closed", fabricKind = kind, variantLabel = "Tela", fabricLabel, controlLabel = "Apertura",
}) {
  const fabricFolder = resourceRoot + fabricKind + "/";
  const modelFolder = resourceRoot + kind + "/";
  const config = {
    reference,
    variantLabel,
    fabricLabel,
    initialVariant: samples[0][0],
    variants: samples.map(([id, label, tape, rail]) => ({
      id, label, tape, rail,
      swatch: officialSwatch(kind === "roller" ? "enrollable-blackout" : kind, id) ?? fabricFolder + id + "-sample.webp",
    })),
    controls: [{ id: "position", label: controlLabel, initial: initialPosition, options: positions }],
  };
  config.loadModel = async (options) => {
    const { loadProceduralModel } = await import("./model.js");
    return loadProceduralModel(kind, modelFolder, fabricFolder, config)(options);
  };
  return config;
}

export const proceduralProducts = {
  vertical: product("vertical", {
    reference: "Vertical manual · Screen Tretto 5 %",
    samples: tretto5,
    positions: verticalPositions,
    controlLabel: "Giro y recogida",
  }),
  romana: product("romana", {
    reference: "Omnirise manual · Screen Tretto 5 %",
    samples: tretto5,
    positions: liftPositions,
    fabricKind: "vertical",
    controlLabel: "Elevación",
  }),
  vertesse: product("vertesse", {
    reference: "Sheer Vertesse · cordel y cadena",
    samples: [
      ["regular-ivory", "Regular · Ivory"],
      ["bisou-white", "Bisou · White"],
      ["soft-sand", "Soft · Sand"],
      ["soft-grey", "Soft · Grey"],
      ["soft-luxury-luxury-sand", "Soft Luxury · Luxury Sand"],
    ],
    positions: verticalPositions,
    controlLabel: "Giro y recogida",
    initialPosition: "tilted",
  }),
  viewtex: product("viewtex", {
    reference: "Viewtex Unimando · cinta de algodón",
    samples: viewtexSamples,
    positions: [
      { id: "closed", label: "Láminas cerradas" },
      { id: "tilted", label: "Giro parcial" },
      { id: "edge", label: "Láminas horizontales" },
      { id: "half", label: "A media altura" },
      { id: "open", label: "Subida" },
    ],
    variantLabel: "Acabado",
    fabricLabel: "Láminas",
    controlLabel: "Giro y elevación",
  }),
  "enrollable-blackout": product("roller", {
    reference: "Blackout Matte 3 · cadena continua",
    samples: [["matte-3-white", "Matte 3 · Blanco"]],
    positions: liftPositions,
    controlLabel: "Enrollado",
  }),
};
