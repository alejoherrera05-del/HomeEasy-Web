import { officialSwatch } from "../../data/catalogFabrics.js";
import { loadTextileModel } from "./model.js";
import { texturePaths } from "./texturePaths.js";

const assetRoot = "/assets/catalog3d/v1";

const sheerLift = {
  bottom: 0.06,
  travel: 2.165,
  period: 0.12,
  rearName: "Tela_Posterior",
  railNames: [
    "Perfil_Inferior", "Inserto_Perfil_Inferior", "Rodillo_Retorno_Inferior",
    "Tela_Retorno_Inferior",
  ],
  fabricNames: ["Tela_Frontal", "Tela_Posterior", "Canto_Textil_Der", "Canto_Textil_Izq"],
};

const sheerBandOffsets = { abierta: 0, media: 0.025, cerrada: 0.05 };

// Centers measured on the textile meshes, in scene coordinates after orientation.
const fabricFocus = {
  panel: {
    closed: [0, 1.44876, 0],
    partial: [-0.54522, 1.44876, 0],
    collected: [-1.0485, 1.44876, 0],
  },
  onda: {
    closed: [0, 1.5047, -0.035],
    partial: [0.48, 1.5047, -0.035],
    collected: [0.96, 1.5047, -0.035],
  },
};

function prepareSheerFabric(gltf, binary, choice) {
  // Quest blends fabric coverage through the weave. Preserve the authored
  // RGBA coverage in the web material, including in lower-resolution mips.
  const textile = gltf.materials.find(material => material.name === "SHEER_FABRIC");
  textile.alphaMode = "BLEND";
  delete textile.alphaCutoff;
  const phase = sheerBandOffsets[choice] / sheerLift.period;
  if (!phase) return;
  // Same source UV convention as apply-sheer-fabric-pack.js.
  const rear = gltf.nodes.find(node => node.name === sheerLift.rearName);
  const accessor = gltf.accessors[gltf.meshes[rear.mesh].primitives[0].attributes.TEXCOORD_0];
  const view = gltf.bufferViews[accessor.bufferView];
  const vertices = new DataView(binary.buffer, binary.byteOffset + (view.byteOffset ?? 0), view.byteLength);
  const stride = view.byteStride ?? 8;
  let vOffset = (accessor.byteOffset ?? 0) + 4;
  for (let vertex = 0; vertex < accessor.count; vertex += 1, vOffset += stride) {
    vertices.setFloat32(vOffset, vertices.getFloat32(vOffset, true) - phase, true);
  }
  if (accessor.min) accessor.min[1] = Math.fround(accessor.min[1] - phase);
  if (accessor.max) accessor.max[1] = Math.fround(accessor.max[1] - phase);
}

// The Onda Phase 1 generator uses the same material-coordinate geometry in
// all ten color packs. Transmission, hem finish and roughness are pack traits.
const ondaFinishes = {
  "velo-coral": { alpha: "BLEND", roughness: 0.62, transmission: 0.34, hem: [0.88, 0.89, 0.86, 1] },
  "traslucente-reverso": { alpha: "BLEND", roughness: 0.74, transmission: 0.12, hem: [0.42, 0.4, 0.36, 1] },
  "blackout-felice": { alpha: "OPAQUE", roughness: 0.87, transmission: 0, hem: [0.42, 0.4, 0.36, 1] },
};

function prepareOndaMaterials(gltf, finish) {
  const fabric = gltf.materials.find(material => material.name === "ONDA_FABRIC");
  const hem = gltf.materials.find(material => material.name === "Terminación inferior");
  fabric.alphaMode = finish.alpha;
  fabric.pbrMetallicRoughness.roughnessFactor = finish.roughness;
  hem.pbrMetallicRoughness.baseColorFactor = finish.hem;
  if (finish.transmission) {
    fabric.extensions.KHR_materials_transmission.transmissionFactor = finish.transmission;
  } else {
    delete fabric.extensions.KHR_materials_transmission;
    gltf.extensionsUsed = gltf.extensionsUsed.filter(name => name !== "KHR_materials_transmission");
  }
}

function options(entries) {
  return entries.map(([id, label]) => ({ id, label }));
}

const shadePositions = options([
  ["closed", "Cerrada"],
  ["partial", "Parcial"],
  ["collected", "Recogida"],
]);

function catalogProduct(id, reference, initialVariant, variantNames, controls, loadModel) {
  const folder = assetRoot + "/" + id;
  return {
    reference,
    initialVariant,
    variants: variantNames.map(([variantId, label]) => ({
      id: variantId,
      label,
      swatch: officialSwatch(({ sheer: "sheer-elegance", onda: "onda-serena" })[id], variantId)
        ?? folder + "/swatches/" + variantId + ".webp",
    })),
    controls,
    loadModel({ variant, values = {} }) {
      const chosen = typeof variant === "string" ? variant : variant?.id;
      const maps = texturePaths[id][chosen ?? initialVariant];
      const current = Object.fromEntries(controls.map(({ id, initial, options }) => [
        id, options.find(option => option.id === values[id])?.id ?? initial,
      ]));
      if (!maps) throw new Error("No se encontró la tela seleccionada.");
      return loadModel(folder, maps, current, chosen ?? initialVariant);
    },
  };
}

export const portedProducts = {
  "sheer-elegance": catalogProduct(
    "sheer", "Serenade Screen Clark", "white",
    [
      ["white", "White"],
      ["alabaster", "Alabaster"],
      ["bronze", "Bronze"],
      ["coffe-cream", "Coffe Cream"],
      ["cream", "Cream"],
      ["dark-grey", "Dark Grey"],
      ["light-grey", "Light Grey"],
      ["lino", "Lino"],
      ["taupe", "Taupe"],
    ],
    [
      { id: "bands", label: "Franjas", initial: "abierta", options: options([
        ["abierta", "Abiertas"], ["media", "Intermedias"], ["cerrada", "Cerradas"],
      ]) },
      { id: "lift", label: "Elevación", initial: "0", options: options([
        ["0", "Extendida"], ["0.5", "A media altura"], ["1", "Recogida"],
      ]) },
    ],
    async (folder, maps, values) => ({
      ...await loadTextileModel(folder, "base", maps, (gltf, binary) => prepareSheerFabric(gltf, binary, values.bands)),
      sheerLift,
    }),
  ),
  "panel-japones": catalogProduct(
    "panel", "Screen Tretto 3%", "white",
    [
      ["white", "White"],
      ["white-grey", "White Grey"],
      ["white-sand", "White Sand"],
      ["white-black", "White Black"],
      ["ebony", "Ebony"],
    ],
    [{ id: "position", label: "Desplazamiento", initial: "closed", options: options([
      ["closed", "Cerrado"], ["partial", "Parcial"], ["collected", "Recogido"],
    ]) }],
    async (folder, maps, values) => ({
      ...await loadTextileModel(folder, values.position, maps),
      focusFabric: fabricFocus.panel[values.position],
    }),
  ),
  "onda-serena": catalogProduct(
    "onda", "AL 2.8", "velo-coral-white",
    [
      ["velo-coral-white", "Velo Coral · White"],
      ["traslucente-reverso-white", "Reverso · White"],
      ["traslucente-reverso-ivory", "Reverso · Ivory"],
      ["traslucente-reverso-grey", "Reverso · Grey"],
      ["traslucente-reverso-taupe", "Reverso · Taupe"],
      ["blackout-felice-white", "Blackout Felice · White"],
      ["blackout-felice-brown", "Blackout Felice · Brown"],
      ["blackout-felice-grey", "Blackout Felice · Grey"],
      ["blackout-felice-sand", "Blackout Felice · Sand"],
      ["blackout-felice-taupe", "Blackout Felice · Taupe"],
    ],
    [{ id: "position", label: "Desplazamiento", initial: "closed", options: shadePositions }],
    async (folder, maps, values, variant) => {
      const finish = ondaFinishes[variant.slice(0, variant.lastIndexOf("-"))];
      return {
        ...await loadTextileModel(folder, values.position, maps, gltf => prepareOndaMaterials(gltf, finish)),
        rotation: [0, Math.PI, 0],
        focusFabric: fabricFocus.onda[values.position],
      };
    },
  ),
};
