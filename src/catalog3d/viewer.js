import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  Plane,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const UP = new Vector3(0, 1, 0);
const HALF_FOV_TANGENT = Math.tan(MathUtils.degToRad(16));

function disposeModel(model) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  model.traverse((node) => {
    if (!node.isMesh) return;
    geometries.add(node.geometry);
    for (const material of [node.material, node.userData.originalMaterial].flat()) {
      if (material) materials.add(material);
    }
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
    material.dispose();
  }
  for (const geometry of geometries) geometry.dispose();
  const images = new Set();
  for (const texture of textures) {
    if (typeof texture.image?.close === "function") images.add(texture.image);
    texture.dispose();
  }
  for (const image of images) image.close();
}

function createLift(model, { bottom, travel, railNames, fabricNames, rearName, period }) {
  const plane = new Plane(UP.clone(), -bottom);
  const rails = [];
  const rear = model.getObjectByName(rearName)?.geometry?.getAttribute("uv");
  const originalRearUV = rear?.array.slice();
  model.updateWorldMatrix(true, true);
  const worldStart = model.localToWorld(new Vector3());
  const worldEnd = model.localToWorld(new Vector3(0, travel, 0));
  model.traverse((node) => {
    if (railNames.includes(node.name)) {
      const offset = node.parent.worldToLocal(worldEnd.clone()).sub(node.parent.worldToLocal(worldStart.clone()));
      rails.push({ node, start: node.position.clone(), offset });
    }
    if (!node.isMesh || !fabricNames.includes(node.name)) return;
    const materials = [node.material].flat().map((material) => {
      const copy = material.clone();
      copy.clippingPlanes = [plane];
      return copy;
    });
    node.userData.originalMaterial = node.material;
    node.material = Array.isArray(node.material) ? materials : materials[0];
  });
  return (position) => {
    const amount = MathUtils.clamp(Number(position) || 0, 0, 1);
    plane.set(UP, -bottom - travel * amount).applyMatrix4(model.matrixWorld);
    for (const { node, start, offset } of rails) node.position.copy(start).addScaledVector(offset, amount);
    if (rear && period) {
      const offset = (2 * travel * amount) / period;
      for (let index = 1; index < rear.array.length; index += rear.itemSize) {
        rear.array[index] = originalRearUV[index] - offset;
      }
      rear.needsUpdate = true;
    }
  };
}

function addLights(scene) {
  scene.add(new HemisphereLight(0xfffbf7, 0x87726b, 2.1));
  scene.add(new AmbientLight(0xffffff, 0.22));

  const key = new DirectionalLight(0xfff4e8, 2.35);
  key.position.set(-3, 5, 6);
  const fill = new DirectionalLight(0xf4f4ff, 1.28);
  fill.position.set(3, 2, -3);
  scene.add(key, fill);
}

export function createProductViewer(container, onContextLost) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.91;
  renderer.localClippingEnabled = true;

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  container.append(canvas);

  const scene = new Scene();
  const stage = new Group();
  const camera = new PerspectiveCamera(32, 1, 0.01, 100);
  const loader = new GLTFLoader();
  addLights(scene);
  scene.add(stage);

  let model;
  let framing;
  let setModelLift;
  let fabricFocus;
  let lift = 0;
  let disposed = false;
  let view = "front";
  let yaw = 0;
  let pitch = 0;
  let pointer;
  let animationFrame;
  let liftFrame;
  const cameraTarget = new Vector3();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function render(progress = 1, from) {
    if (!framing || disposed) return;
    const { center, size, top } = framing;
    const target = center.clone();
    const fitted = Math.max(size.y / 2, size.x / (2 * camera.aspect)) / HALF_FOV_TANGENT;
    let distance = fitted * 1.16 + size.z * 0.5;
    if (view === "fabric") {
      if (fabricFocus) target.copy(fabricFocus);
      else target.y += size.y * (0.10 + lift * 0.35);
      distance = fitted * 0.42;
    }
    if (view === "rail") {
      target.y = top - size.y * 0.035;
      distance = fitted * 0.43;
    }

    camera.position.set(
      target.x + distance * Math.sin(yaw) * Math.cos(pitch),
      target.y + distance * Math.sin(pitch),
      target.z + distance * Math.cos(yaw) * Math.cos(pitch),
    );
    if (from) {
      camera.position.lerpVectors(from.position, camera.position, progress);
      target.lerpVectors(from.target, target, progress);
    }
    camera.lookAt(target);
    cameraTarget.copy(target);
    renderer.render(scene, camera);
  }

  function stopCameraMotion() {
    window.cancelAnimationFrame(animationFrame);
  }

  function animateCamera() {
    stopCameraMotion();
    if (reducedMotion.matches) {
      render();
      return;
    }
    const from = { position: camera.position.clone(), target: cameraTarget.clone() };
    const startedAt = performance.now();
    const draw = (now) => {
      const fraction = MathUtils.clamp((now - startedAt) / 240, 0, 1);
      render(1 - Math.pow(1 - fraction, 3), from);
      if (fraction < 1 && !disposed) animationFrame = window.requestAnimationFrame(draw);
    };
    animationFrame = window.requestAnimationFrame(draw);
  }

  function resize() {
    if (disposed || !container.clientWidth || !container.clientHeight) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function startDrag(event) {
    if (!model || pointer || !event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch, dragging: false };
    if (event.pointerType !== "touch") canvas.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (event.pointerId !== pointer?.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging) {
      if (Math.hypot(dx, dy) < 6) return;
      if (event.pointerType === "touch" && Math.abs(dy) >= Math.abs(dx)) {
        pointer = undefined;
        return;
      }
      pointer.dragging = true;
      canvas.setPointerCapture(event.pointerId);
    }
    stopCameraMotion();
    yaw = pointer.yaw - dx * 0.009;
    if (event.pointerType !== "touch") pitch = MathUtils.clamp(pointer.pitch + dy * 0.007, -0.75, 0.75);
    render();
  }

  function stopDrag(event) {
    if (event.pointerId === pointer?.id) pointer = undefined;
  }

  function contextLost(event) {
    event.preventDefault();
    onContextLost();
  }

  canvas.addEventListener("pointerdown", startDrag);
  canvas.addEventListener("pointermove", moveDrag);
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("lostpointercapture", stopDrag);
  canvas.addEventListener("webglcontextlost", contextLost);

  function setLift(value) {
    lift = Number(value) || 0;
    setModelLift?.(lift);
    render();
  }

  return {
    async show(result, signal) {
      let next = result.object;
      if (!next && !signal.aborted && !disposed) next = (await loader.loadAsync(result.url)).scene;
      if (signal.aborted || disposed) {
        if (next) disposeModel(next);
        return false;
      }
      try {
        if (result.rotation) next.rotation.set(...result.rotation);
        next.updateWorldMatrix(true, true);
        const bounds = new Box3().setFromObject(next);
        if (bounds.isEmpty()) throw new Error("Empty product geometry");

        if (!framing) {
          framing = {
            center: bounds.getCenter(new Vector3()),
            size: bounds.getSize(new Vector3()),
            top: bounds.max.y,
          };
        }

        const nextLift = result.sheerLift ? createLift(next, result.sheerLift) : undefined;
        if (model) {
          stage.remove(model);
          disposeModel(model);
        }
        model = next;
        stage.add(model);
        setModelLift = nextLift;
        fabricFocus = result.focusFabric ? new Vector3(...result.focusFabric) : undefined;
        setLift(lift);
        return true;
      } catch (error) {
        if (model === next) {
          stage.remove(next);
          model = undefined;
          setModelLift = undefined;
        }
        disposeModel(next);
        throw error;
      }
    },
    hasModel: () => Boolean(model),
    setLift(value) {
      window.cancelAnimationFrame(liftFrame);
      const next = Number(value) || 0;
      if (!setModelLift || reducedMotion.matches || next === lift) {
        setLift(next);
        return;
      }
      const from = lift;
      const start = performance.now();
      const draw = (now) => {
        const fraction = MathUtils.clamp((now - start) / 380, 0, 1);
        setLift(MathUtils.lerp(from, next, fraction * fraction * (3 - 2 * fraction)));
        if (fraction < 1 && !disposed) liftFrame = window.requestAnimationFrame(draw);
      };
      liftFrame = window.requestAnimationFrame(draw);
    },
    setView(nextView) {
      view = nextView;
      yaw = view === "rail" ? -0.22 : 0;
      pitch = view === "rail" ? 0.16 : 0;
      animateCamera();
    },
    rotate() {
      yaw += Math.PI / 6;
      animateCamera();
    },
    dispose() {
      disposed = true;
      stopCameraMotion();
      window.cancelAnimationFrame(liftFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      if (model) {
        stage.remove(model);
        disposeModel(model);
        model = undefined;
      }
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
