const archiveRequests = new Map();

// The gzip payload stores one table of distinct Unity meshes followed by
// the part names, materials, and local transforms for each mechanism stop.
export function readCatalogArchive(buffer) {
  const view = new DataView(buffer);
  const decoder = new TextDecoder();
  let offset = 0;

  function int() {
    const value = view.getInt32(offset, true);
    offset += 4;
    return value;
  }

  function floats(count) {
    return Array.from({ length: count }, () => {
      const value = view.getFloat32(offset, true);
      offset += 4;
      return value;
    });
  }

  function array(Type, count) {
    const value = new Type(buffer, offset, count);
    offset += value.byteLength;
    return value;
  }

  function string() {
    return decoder.decode(array(Uint8Array, int()));
  }

  if (int() !== 0x31453348) throw new Error("El archivo 3D no es compatible");
  const meshes = Array.from({ length: int() }, () => {
    const meshSize = int();
    const end = offset + meshSize;
    const count = int();
    const indexCount = int();
    const positions = array(Float32Array, count * 3);
    const normals = array(Float32Array, count * 3);
    const uv = array(Float32Array, count * 2);
    const colors = int() ? array(Uint8Array, count * 4) : null;
    const indexType = count <= 65535 ? Uint16Array : Uint32Array;
    const indices = array(indexType, indexCount);
    if (end !== offset) throw new Error("El archivo 3D contiene una malla inválida");
    offset = end + ((4 - meshSize % 4) % 4);
    return { positions, normals, uv, colors, indices };
  });

  const poses = new Map(Array.from({ length: int() }, () => {
    const name = string();
    const nodes = Array.from({ length: int() }, () => ({
      parent: int(),
      meshId: int(),
      name: string(),
      shader: string(),
      position: floats(3),
      rotation: floats(4),
      scale: floats(3),
      color: floats(4),
    }));
    return [name, nodes];
  }));
  return { meshes, poses };
}

export function loadCatalogArchive(url) {
  if (!archiveRequests.has(url)) {
    const request = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error("No se pudo cargar la malla del producto");
      const decompressed = response.body.pipeThrough(new DecompressionStream("gzip"));
      return readCatalogArchive(await new Response(decompressed).arrayBuffer());
    })().catch((error) => {
      archiveRequests.delete(url);
      throw error;
    });
    archiveRequests.set(url, request);
  }
  return archiveRequests.get(url);
}
