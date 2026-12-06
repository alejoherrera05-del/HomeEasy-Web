import { Box3, BufferAttribute, BufferGeometry, Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, Vector3 } from "three";
import { loadCatalogArchive } from "./archive.js";
import { buildHardwareMaterial, buildProceduralMaterials } from "./materials.js";

const fabricShaders = new Set([
  "HomeEasy/Studio Screen Tretto",
  "HomeEasy/Vertesse",
  "HomeEasy/Viewtex",
  "HomeEasy/GardenBlackout",
]);

function buildGeometry(mesh) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(mesh.positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(mesh.normals, 3));
  geometry.setAttribute("uv", new BufferAttribute(mesh.uv, 2));
  geometry.setIndex(new BufferAttribute(mesh.indices, 1));
  if (mesh.colors) {
    geometry.setAttribute("veilFeature", new BufferAttribute(mesh.colors, 4, true));
    const shade = new Float32Array(mesh.positions.length);
    for (let i = 0; i < shade.length / 3; i++) {
      shade.fill(mesh.colors[i * 4] / 255, i * 3, i * 3 + 3);
    }
    geometry.setAttribute("color", new BufferAttribute(shade, 3));
  }
  return geometry;
}

function useViewtexMaterials(geometry, mesh) {
  // Viewtex's generator reserves negative V for the cotton tapes.
  let tapeStart = 0;
  while (tapeStart < mesh.indices.length && mesh.uv[mesh.indices[tapeStart] * 2 + 1] >= 0) {
    tapeStart += 3;
  }
  geometry.addGroup(0, tapeStart, 0);
  geometry.addGroup(tapeStart, mesh.indices.length - tapeStart, 1);
}

function useRollerUV(geometry, mesh, node, drop) {
  const uv = new Float32Array(mesh.uv.length);
  const roll = node.name.startsWith("Rollo");
  for (let i = 0; i < mesh.positions.length / 3; i++) {
    const turn = 0.25 - mesh.uv[i * 2 + 1];
    const around = (turn - Math.floor(turn)) * Math.PI * 2 * node.scale[1];
    uv[i * 2] = mesh.positions[i * 3] / 0.064;
    uv[i * 2 + 1] = (roll ? drop + around : drop * (1 + mesh.positions[i * 3 + 1])) / 0.064;
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
}

function buildPearls(mesh, material, sphere) {
  // Unity expands these coincident vertices in its pearl shader. Preserve the
  // original centres and physical radii as solid instanced beads on the web.
  const pearls = new InstancedMesh(sphere, material, mesh.positions.length / 12);
  const matrix = new Matrix4();
  for (let i = 0; i < pearls.count; i++) {
    const radius = Math.abs(mesh.uv[i * 8]);
    const [x, y, z] = mesh.positions.subarray(i * 12, i * 12 + 3);
    matrix.makeScale(radius, radius, radius);
    matrix.setPosition(x, y, z);
    pearls.setMatrixAt(i, matrix);
  }
  return pearls;
}

function instantiate({ archive, pose, kind, materials, variant }) {
  const nodes = archive.poses.get(pose);
  if (!nodes) throw new Error("Posición 3D no disponible");

  const geometries = new Map();
  const finishes = new Map();
  const makeFinish = (node) => {
    const key = kind === "viewtex"
      ? node.shader + node.name
      : node.shader + node.color.join(",");
    if (!finishes.has(key)) finishes.set(key, buildHardwareMaterial(node, kind, variant));
    return finishes.get(key);
  };

  const drop = kind === "roller"
    ? nodes.find((node) => node.name.startsWith("Blackout Matte 3")).scale[1]
    : null;
  const children = [];
  const product = new Group();
  const fabricParts = [];
  let pearlGeometry;
  for (const node of nodes) {
    const mesh = archive.meshes[node.meshId];
    let object;
    if (!mesh) {
      object = new Group();
    } else if (node.shader === "HomeEasy/Studio Pearl") {
      pearlGeometry ??= new SphereGeometry(1, 8, 6);
      object = buildPearls(mesh, makeFinish(node), pearlGeometry);
    } else {
      const fabric = fabricShaders.has(node.shader);
      if (!geometries.has(node.meshId)) {
        const geometry = buildGeometry(mesh);
        if (fabric && kind === "viewtex") useViewtexMaterials(geometry, mesh);
        if (fabric && kind === "roller") useRollerUV(geometry, mesh, node, drop);
        geometries.set(node.meshId, geometry);
      }
      const geometry = geometries.get(node.meshId);
      const material = fabric
        ? (materials.tape ? [materials.fabric, materials.tape] : materials.fabric)
        : makeFinish(node);
      object = new Mesh(geometry, material);
      if (fabric) fabricParts.push(object);
      if (fabric && materials.depth) {
        const depth = new Mesh(geometry, materials.depth);
        depth.name = "Profundidad de las lamas";
        depth.renderOrder = -1;
        object.add(depth);
      }
    }
    object.name = node.name;
    object.position.fromArray(node.position);
    object.quaternion.fromArray(node.rotation);
    object.scale.fromArray(node.scale);
    (node.parent < 0 ? product : children[node.parent]).add(object);
    children.push(object);
  }
  product.updateMatrixWorld(true);
  const fabricBounds = new Box3();
  for (const part of fabricParts) {
    fabricBounds.expandByObject(part);
  }
  const focusFabric = fabricBounds.isEmpty() ? undefined : fabricBounds.getCenter(new Vector3()).toArray();
  return { object: product, focusFabric };
}

export function loadProceduralModel(kind, modelFolder, fabricFolder, productConfig) {
  return async ({ variant: selected, values }) => {
    const variantId = typeof selected === "string" ? selected : selected?.id;
    const variant = productConfig.variants.find(({ id }) => id === variantId)
      ?? productConfig.variants.find(({ id }) => id === productConfig.initialVariant);
    const prefix = kind === "vertesse" && variant.id.startsWith("soft-") ? "soft-" : "";
    const pose = prefix + (values?.position ?? productConfig.controls[0].initial);
    const [archive, materials] = await Promise.all([
      loadCatalogArchive(modelFolder + "geometry.bin"),
      buildProceduralMaterials(kind, variant, fabricFolder),
    ]);
    return instantiate({ archive, pose, kind, materials, variant });
  };
}
