export const HOMMY_PRELOAD_MARGIN = "600px 0px";

// The static official image is already mounted. Fetch the articulated layers
// only as the adviser approaches the viewport, including direct anchor entry.
export function observeHommyProximity(element, onNear, {
  Observer = globalThis.IntersectionObserver,
} = {}) {
  if (!element) return () => {};
  if (typeof Observer !== "function") {
    onNear();
    return () => {};
  }

  let active = true;
  const observer = new Observer((entries) => {
    if (!active || !entries.some((entry) => entry.isIntersecting)) return;
    active = false;
    observer.disconnect();
    onNear();
  }, { rootMargin: HOMMY_PRELOAD_MARGIN, threshold: 0 });
  observer.observe(element);
  return () => {
    active = false;
    observer.disconnect();
  };
}

function defaultLoadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = async () => {
      try {
        if (typeof image.decode === "function") await image.decode();
        resolve(source);
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error(`No se pudo cargar ${source}`));
    image.src = source;
  });
}

export async function preloadHommyLayers({
  layers,
  criticalLayers,
  fallbackLayers = {},
  loadImage = defaultLoadImage,
  signal,
}) {
  const entries = Object.entries(layers);
  const results = await Promise.allSettled(entries.map(async ([name, source]) => {
    if (signal?.aborted) throw new Error("Carga de Hommy cancelada");
    try {
      await loadImage(source, name);
      return source;
    } catch (error) {
      const fallback = fallbackLayers[name];
      if (signal?.aborted || !fallback || fallback === source) throw error;
      await loadImage(fallback, name);
      return fallback;
    }
  }));
  const loaded = [];
  const failed = [];
  const sources = {};
  results.forEach((result, index) => {
    const name = entries[index][0];
    if (result.status === "fulfilled") {
      loaded.push(name);
      sources[name] = result.value;
    } else failed.push({ name, reason: result.reason instanceof Error ? result.reason.message : String(result.reason) });
  });
  const criticalSet = new Set(criticalLayers);
  const criticalFailed = failed.filter(({ name }) => criticalSet.has(name));
  const optionalFailed = failed.filter(({ name }) => !criticalSet.has(name));
  return {
    cancelled: Boolean(signal?.aborted),
    status: criticalFailed.length ? "fallback" : "ready",
    loaded,
    sources,
    failed,
    criticalFailed,
    optionalFailed,
  };
}

export function createLatestReactionQueue(execute) {
  let rendererStatus = "checking";
  let pending = null;
  let lastExecutedSequence = 0;
  let disposed = false;

  const run = (reaction) => {
    if (disposed || rendererStatus !== "ready" || !reaction?.sequence) return false;
    if (reaction.sequence <= lastExecutedSequence) return false;
    lastExecutedSequence = reaction.sequence;
    pending = null;
    execute(reaction);
    return true;
  };

  return {
    receive(reaction) {
      if (disposed || !reaction?.sequence || reaction.sequence <= lastExecutedSequence) return false;
      if (rendererStatus === "ready") return run(reaction);
      if (rendererStatus === "checking" && (!pending || reaction.sequence >= pending.sequence)) pending = reaction;
      return false;
    },
    setRendererStatus(status) {
      if (disposed) return false;
      rendererStatus = status;
      if (status === "fallback") pending = null;
      return status === "ready" && pending ? run(pending) : false;
    },
    dispose() {
      disposed = true;
      pending = null;
    },
    getSnapshot() {
      return {
        rendererStatus,
        pendingSequence: pending?.sequence ?? 0,
        lastExecutedSequence,
        disposed,
      };
    },
  };
}
