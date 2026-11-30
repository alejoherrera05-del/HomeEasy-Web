import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  HOMMY_LAYERS,
  HOMMY_ORIGINAL_LAYERS,
  HOMMY_OFFICIAL_WEBP,
} from "../src/components/hommyAssets.js";
import {
  createLatestReactionQueue,
  observeHommyProximity,
  preloadHommyLayers,
} from "../src/components/hommyRuntime.js";
import { HERO_SCENE } from "../src/hero/heroScene.config.js";

function observerHarness() {
  let callback;
  const observations = [];
  let disconnects = 0;
  class Observer {
    constructor(listener, options) {
      callback = listener;
      assert.equal(options.rootMargin, "600px 0px");
      assert.equal(options.threshold, 0);
    }
    observe(element) { observations.push(element); }
    disconnect() { disconnects += 1; }
  }
  return {
    Observer,
    observations,
    deliver(isIntersecting) { callback([{ isIntersecting }]); },
    get disconnects() { return disconnects; },
  };
}

test("articulated layers wait until Hommy approaches the viewport and load once", async () => {
  const harness = observerHarness();
  const element = {};
  const requested = [];
  let pending;
  const stop = observeHommyProximity(element, () => {
    pending = preloadHommyLayers({
      layers: HOMMY_LAYERS,
      criticalLayers: Object.keys(HOMMY_LAYERS),
      loadImage: async (source) => { requested.push(source); },
    });
  }, harness);
  assert.deepEqual(harness.observations, [element]);
  assert.equal(requested.length, 0);
  harness.deliver(false);
  assert.equal(requested.length, 0, "an offscreen page must not fetch the rig");
  harness.deliver(true);
  await pending;
  assert.deepEqual(requested, Object.values(HOMMY_LAYERS));
  harness.deliver(true);
  assert.equal(requested.length, 15, "scroll or resize must not restart the preload");
  assert.equal(harness.disconnects, 1);
  stop();
});

test("unmount before proximity ignores late observer callbacks", () => {
  const harness = observerHarness();
  let starts = 0;
  const stop = observeHommyProximity({}, () => { starts += 1; }, harness);
  stop();
  harness.deliver(true);
  assert.equal(starts, 0);
});

test("browsers without IntersectionObserver still load the usable rig", () => {
  let starts = 0;
  const stop = observeHommyProximity({}, () => { starts += 1; }, { Observer: undefined });
  assert.equal(starts, 1);
  assert.equal(typeof stop, "function");
  stop();
});

test("a failed optimized layer uses its immutable PNG and preserves queued reactions", async () => {
  const requests = [];
  const executed = [];
  const queue = createLatestReactionQueue((reaction) => executed.push(reaction.sequence));
  queue.receive({ sequence: 1 });
  queue.receive({ sequence: 2 });
  const result = await preloadHommyLayers({
    layers: { body: "body.lossless.webp", head: "head.lossless.webp" },
    fallbackLayers: { body: "body.png", head: "head.png" },
    criticalLayers: ["body", "head"],
    loadImage: async (source) => {
      requests.push(source);
      if (source.endsWith(".webp")) throw new Error("unsupported format");
    },
  });
  assert.equal(result.status, "ready");
  assert.deepEqual(result.sources, { body: "body.png", head: "head.png" });
  assert.equal(requests.length, 4);
  queue.setRendererStatus(result.status);
  queue.setRendererStatus(result.status);
  assert.deepEqual(executed, [2]);
});

test("if both formats fail for a critical layer the official fallback remains usable", async () => {
  const result = await preloadHommyLayers({
    layers: { body: "body.lossless.webp" },
    fallbackLayers: { body: "body.png" },
    criticalLayers: ["body"],
    loadImage: async () => { throw new Error("offline"); },
  });
  assert.equal(result.status, "fallback");
  assert.deepEqual(result.loaded, []);
  assert.deepEqual(result.criticalFailed.map(({ name }) => name), ["body"]);
});

test("an aborted request does not start the heavier PNG fallback", async () => {
  const controller = new AbortController();
  const requests = [];
  const result = await preloadHommyLayers({
    layers: { body: "body.lossless.webp" },
    fallbackLayers: { body: "body.png" },
    criticalLayers: ["body"],
    signal: controller.signal,
    loadImage: async (source) => {
      requests.push(source);
      controller.abort();
      throw new Error("cancelled");
    },
  });
  assert.equal(result.cancelled, true);
  assert.deepEqual(requests, ["body.lossless.webp"]);
});

test("lossless production assets match the independently decoded pixel-verification manifest", async () => {
  const manifest = JSON.parse(await readFile(
    new URL("../docs/audit-2026-11-30/performance-assets.json", import.meta.url), "utf8",
  ));
  const derivatives = new Map(manifest.assets.map((asset) => [asset.derived, asset]));
  const active = [
    ...Object.values(HOMMY_LAYERS),
    HOMMY_OFFICIAL_WEBP,
    ...Object.values(HERO_SCENE.assets).filter((path) => path.endsWith(".lossless.webp")),
  ];
  assert.equal(active.length, 20);
  for (const path of active) {
    const asset = derivatives.get(path);
    assert.ok(asset, `Missing exact-pixel verification for ${path}`);
    assert.equal(asset.decoded_rgba_equal, true);
    assert.equal(asset.colour_profile_equal, true);
    const original = await readFile(new URL(`../public${asset.original}`, import.meta.url));
    const derived = await readFile(new URL(`../public${path}`, import.meta.url));
    assert.equal(createHash("sha256").update(original).digest("hex"), asset.original_sha256);
    assert.equal(createHash("sha256").update(derived).digest("hex"), asset.derived_sha256);
    assert.equal(original.length, asset.original_bytes);
    assert.equal(derived.length, asset.derived_bytes);
    assert.ok(derived.length < original.length, `No byte saving for ${path}`);
  }
  assert.equal(Object.keys(HOMMY_ORIGINAL_LAYERS).length, 15);
});
