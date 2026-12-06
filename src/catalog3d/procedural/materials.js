import {
  ClampToEdgeWrapping, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial,
  RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2,
} from "three";

const textureLoader = new TextureLoader();

async function texture(url, { color = false, repeat = 0 } = {}) {
  const map = await textureLoader.loadAsync(url);
  if (color) map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  if (repeat) map.repeat.set(repeat, repeat);
  map.anisotropy = 8;
  return map;
}

function transparentFabric(settings) {
  return new MeshStandardMaterial({
    ...settings,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
  });
}

function screenMaterial(kind, { map, normalMap, roughnessMap }) {
  const material = transparentFabric({
    map, normalMap, roughnessMap, roughness: 1,
    normalScale: new Vector2(0.45, 0.45),
    vertexColors: kind === "romana",
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      "#include <map_fragment>\n" +
      "float nearFace = abs(dot(normalize(vNormal), normalize(vViewPosition)));\n" +
      "diffuseColor.a = 1.0 - (1.0 - diffuseColor.a) * smoothstep(.025, .54, nearFace);",
    );
  };
  return material;
}

function veilInputs(shader, keepUV) {
  const uvVertex = keepUV ? "varying vec2 catalogWeave;" : "";
  const uvAssign = keepUV ? "catalogWeave = uv;" : "";
  shader.vertexShader = "attribute vec4 veilFeature;\nvarying vec4 catalogVeil;\n" +
    uvVertex + "\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ncatalogVeil = veilFeature;\n" + uvAssign,
    );
  shader.fragmentShader = "varying vec4 catalogVeil;\n" + uvVertex + "\n" + shader.fragmentShader;
}

function veilMaterials(map) {
  const fabric = transparentFabric({ map, roughness: 0.93 });
  fabric.onBeforeCompile = (shader) => {
    veilInputs(shader, true);
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", [
      "#include <map_fragment>",
      "const float drop = 2.338;",
      "float edge = min(catalogWeave.y, drop - catalogWeave.y);",
      "float aa = max(.00025, fwidth(catalogWeave.y));",
      "float hem = 1.0 - smoothstep(.012, .012 + aa, edge);",
      "float seam = 1.0 - smoothstep(.00035, .00035 + aa, abs(edge - .012));",
      "float rim = 1.0 - smoothstep(.012, .035 + fwidth(catalogVeil.a), min(catalogVeil.a, 1.0 - catalogVeil.a));",
      "float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));",
      "vec3 veil = mix(diffuseColor.rgb, vec3(1.0, .97, .90), .24);",
      "float headShadow = 1.0 - .24 * exp(-max(0.0, drop - catalogWeave.y) * 14.0);",
      "diffuseColor.rgb = mix(veil, diffuseColor.rgb, catalogVeil.r) * catalogVeil.g * headShadow * (1.0 - .13 * seam - .08 * rim - .04 * hem);",
      "float density = clamp(diffuseColor.a + .18 * hem + .14 * rim + .38 * catalogVeil.b, 0.0, 1.0);",
      "float veilOpacity = 1.0 - pow(max(.001, 1.0 - density), 1.0 / max(.18, facing));",
      "diffuseColor.a = mix(veilOpacity, .945 + .04 * hem, catalogVeil.r);",
    ].join("\n"));
  };

  const depth = new MeshBasicMaterial({ colorWrite: false, side: DoubleSide });
  depth.onBeforeCompile = (shader) => {
    veilInputs(shader, false);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <alphatest_fragment>",
      "#include <alphatest_fragment>\nif (catalogVeil.r < .5) discard;",
    );
  };
  return { fabric, depth };
}

function tapeMaterial(color) {
  const material = new MeshStandardMaterial({ color, side: DoubleSide, roughness: 0.9 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = "varying vec2 catalogTape;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ncatalogTape = uv;",
    );
    shader.fragmentShader = "varying vec2 catalogTape;\n" + shader.fragmentShader.replace(
      "#include <map_fragment>",
      [
        "#include <map_fragment>",
        "vec2 thread = catalogTape * vec2(18.0, 1550.0);",
        "vec2 contrast = 1.0 - smoothstep(vec2(.12), vec2(.48), fwidth(thread));",
        "float profile = .94 + .06 * dot(cos(thread * 6.283185), contrast);",
        "diffuseColor.rgb *= profile * (.76 + .24 * smoothstep(0.0, .09, min(catalogTape.x, 1.0 - catalogTape.x)));",
      ].join("\n"),
    );
  };
  return material;
}

export async function buildProceduralMaterials(kind, variant, folder) {
  const load = (filename, options) => texture(folder + filename, options);
  const sourceName = variant.id + ".webp";

  switch (kind) {
    case "vertical":
    case "romana": {
      const screen = { repeat: 1 / 0.0224 };
      const [map, normalMap, roughnessMap] = await Promise.all([
        load(sourceName, { ...screen, color: true }),
        load("normal.webp", screen),
        load("roughness.webp", screen),
      ]);
      return { fabric: screenMaterial(kind, { map, normalMap, roughnessMap }) };
    }
    case "vertesse":
      return veilMaterials(await load(sourceName, { color: true, repeat: 1 / 0.032 }));
    case "viewtex": {
      const map = await load(sourceName, { color: true });
      return {
        fabric: new MeshStandardMaterial({ map, roughness: 0.62, side: DoubleSide }),
        tape: tapeMaterial(variant.tape),
      };
    }
    case "roller": {
      const [map, normalMap] = await Promise.all([
        load(sourceName, { color: true, repeat: 1 }),
        load("normal.webp", { repeat: 1 }),
      ]);
      return { fabric: new MeshStandardMaterial({ map, normalMap, roughness: 0.87, side: DoubleSide }) };
    }
    default:
      throw new Error("Referencia 3D desconocida");
  }
}

export function buildHardwareMaterial(node, kind, variant) {
  if (node.shader === "HomeEasy/Guía transparente de cadena") {
    return transparentFabric({ color: "#ddd8d1", opacity: 0.36, roughness: 0.35 });
  }
  const [r, g, b] = node.color;
  const color = new Color().setRGB(r, g, b);
  if (kind === "viewtex") {
    color.set(node.name === "Cadena continua" ? variant.tape : variant.rail);
  }
  return new MeshStandardMaterial({
    color,
    roughness: node.shader === "HomeEasy/Studio Pearl" ? 0.36 : 0.44,
    metalness: 0,
  });
}
