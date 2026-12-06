const GLTF_MAGIC = 0x46546c67;
const GLTF_JSON = 0x4e4f534a;
const GLTF_BIN = 0x004e4942;
const WEBP_EXTENSION = "EXT_texture_webp";

const cache = new Map();

function getAsset(path) {
  if (cache.has(path)) {
    const previous = cache.get(path);
    cache.delete(path);
    cache.set(path, previous);
    return previous;
  }
  const request = fetch(path)
    .then(response => {
      if (!response.ok) throw new Error("El recurso 3D devolvió HTTP " + response.status);
      return response.arrayBuffer();
    })
    .catch(error => {
      if (cache.get(path) === request) cache.delete(path);
      throw error;
    });
  cache.set(path, request);
  if (cache.size > 12) cache.delete(cache.keys().next().value);
  return request;
}

async function decompress(bytes) {
  const signature = new Uint8Array(bytes, 0, 2);
  if (signature[0] !== 0x1f || signature[1] !== 0x8b) return bytes;
  if (typeof DecompressionStream === "function") {
    const gzip = new Blob([bytes]).stream();
    return new Response(gzip.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  const { gunzipSync } = await import("three/addons/libs/fflate.module.js");
  return gunzipSync(new Uint8Array(bytes)).buffer;
}

function unpackModel(bytes) {
  const header = new DataView(bytes);
  const jsonLength = header.getUint32(12, true);
  if (header.getUint32(0, true) !== GLTF_MAGIC || header.getUint32(4, true) !== 2 ||
      header.getUint32(16, true) !== GLTF_JSON || header.getUint32(24 + jsonLength, true) !== GLTF_BIN) {
    throw new Error("El recurso 3D tiene un formato inválido.");
  }
  const json = new Uint8Array(bytes, 20, jsonLength);
  const gltf = JSON.parse(new TextDecoder().decode(json));
  const binary = new Uint8Array(bytes, 28 + jsonLength, header.getUint32(20 + jsonLength, true));
  return { gltf, binary };
}

const alignment = length => (4 - length % 4) % 4;

function chunkHeader(size, format) {
  const bytes = new ArrayBuffer(8);
  const view = new DataView(bytes);
  view.setUint32(0, size, true);
  view.setUint32(4, format, true);
  return bytes;
}

function packModel(gltf, chunks, binaryLength) {
  gltf.buffers[0].byteLength = binaryLength;
  const json = new TextEncoder().encode(JSON.stringify(gltf));
  const jsonPadding = new Uint8Array(alignment(json.byteLength)).fill(0x20);
  const jsonLength = json.byteLength + jsonPadding.byteLength;
  const fileHeader = new DataView(new ArrayBuffer(12));
  fileHeader.setUint32(0, GLTF_MAGIC, true);
  fileHeader.setUint32(4, 2, true);
  fileHeader.setUint32(8, 12 + 8 + jsonLength + 8 + binaryLength, true);
  return new Blob(
    [fileHeader.buffer, chunkHeader(jsonLength, GLTF_JSON), json, jsonPadding,
      chunkHeader(binaryLength, GLTF_BIN), ...chunks],
    { type: "model/gltf-binary" },
  );
}

function embedFabricMaps(gltf, binary, maps) {
  const chunks = [binary];
  let length = binary.byteLength;
  gltf.images.forEach((image, index) => {
    const bytes = maps[image.uri];
    if (!bytes) return;
    const bufferView = gltf.bufferViews.length;
    gltf.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.byteLength });
    gltf.images[index] = { bufferView, mimeType: "image/webp" };
    const padding = new Uint8Array(alignment(bytes.byteLength));
    chunks.push(bytes, padding);
    length += bytes.byteLength + padding.byteLength;
    for (const texture of gltf.textures.filter(texture => texture.source === index)) {
      texture.extensions = { ...texture.extensions, [WEBP_EXTENSION]: { source: index } };
      delete texture.source;
    }
  });
  gltf.extensionsUsed = [...new Set([...(gltf.extensionsUsed ?? []), WEBP_EXTENSION])];
  gltf.extensionsRequired = [...new Set([...(gltf.extensionsRequired ?? []), WEBP_EXTENSION])];
  return packModel(gltf, chunks, length);
}

export async function loadTextileModel(basePath, state, texturePaths, prepare) {
  const [compressed, textures] = await Promise.all([
    getAsset(basePath + "/model-" + state + ".glb.gz"),
    Promise.all(Object.entries(texturePaths).map(async ([slot, path]) => [
      slot + ".webp", await getAsset(basePath + "/" + path),
    ])),
  ]);
  const { gltf, binary } = unpackModel(await decompress(compressed));
  prepare?.(gltf, binary);
  const url = URL.createObjectURL(embedFabricMaps(gltf, binary, Object.fromEntries(textures)));
  return { url, revoke: () => URL.revokeObjectURL(url) };
}
