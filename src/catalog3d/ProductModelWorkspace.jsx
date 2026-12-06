import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowClockwise, CornersOut, MagnifyingGlassPlus, Ruler } from "@phosphor-icons/react";
import { createProductViewer } from "./viewer.js";

function CameraControls({ viewer, fabricLabel }) {
  return (
    <div className="product-model-camera" role="group" aria-label="Controles de la vista 3D">
      <button type="button" onClick={() => viewer.rotate()}><ArrowClockwise size={20} /> Girar</button>
      <button type="button" aria-label={fabricLabel ? "Acercar a las láminas" : "Acercar al tejido"} onClick={() => viewer.setView("fabric")}>
        <MagnifyingGlassPlus size={20} /> {fabricLabel || "Tejido"}
      </button>
      <button type="button" aria-label="Acercar al riel" onClick={() => viewer.setView("rail")}><Ruler size={20} /> Riel</button>
      <button type="button" aria-label="Vista frontal" title="Restablecer vista" onClick={() => viewer.setView("front")}><CornersOut size={20} /> Frontal</button>
    </div>
  );
}

function MechanismControl({ control, value, onChange }) {
  const { label, options } = control;
  const index = options.findIndex(({ id }) => id === value);
  if (options.length > 3) {
    return (
      <label className="product-model-mechanism product-model-slider">
        <span>{label}</span>
        <input
          type="range"
          min={0}
          max={options.length - 1}
          value={index}
          aria-label={label}
          aria-valuetext={options[index].label}
          onChange={(event) => onChange(options[event.target.value].id)}
        />
        <span className="product-model-position">{options[index].label}</span>
      </label>
    );
  }

  return (
    <div className="product-model-mechanism" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="product-model-positions">
        {options.map(({ id, label: option }) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

export function ProductModelWorkspace({ config, photo, initialValues, initialVariant, controlsTarget }) {
  const [variantId, setVariantId] = useState(initialVariant ?? config.initialVariant);
  const [values, setValues] = useState(() => Object.fromEntries(config.controls.map((control) => [control.id, initialValues?.[control.id] ?? control.initial])));
  const [status, setStatus] = useState("loading");
  const [hasModel, setHasModel] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const mount = useRef(null);
  const viewer = useRef(null);
  const { lift, ...geometryValues } = values;
  const geometryKey = JSON.stringify(geometryValues);
  const variant = config.variants.find(({ id }) => id === variantId);
  const ready = hasModel && status !== "error";

  useEffect(() => {
    setHasModel(false);
    setStatus("loading");
    let instance;
    try {
      instance = createProductViewer(mount.current, () => {
        setStatus("error");
        instance.dispose();
        viewer.current = null;
      });
      viewer.current = instance;
    } catch {
      setStatus("error");
      return undefined;
    }

    return () => {
      if (viewer.current === instance) {
        instance.dispose();
        viewer.current = null;
      }
    };
  }, [attempt]);

  useEffect(() => {
    const instance = viewer.current;
    if (!instance) return undefined;
    const request = new AbortController();
    setStatus("loading");

    async function load() {
      let result;
      try {
        result = await config.loadModel({
          variant: variantId, values: JSON.parse(geometryKey), signal: request.signal,
        });
        const shown = await instance.show(result, request.signal);
        if (!shown || request.signal.aborted || viewer.current !== instance) return;
        setHasModel(true);
        setStatus("ready");
      } catch {
        if (!request.signal.aborted && viewer.current === instance) setStatus("error");
      } finally {
        result?.revoke?.();
      }
    }

    // Coalesce movement across several positions when a range is scrubbed.
    const timer = window.setTimeout(load, instance.hasModel() ? 90 : 0);
    return () => {
      window.clearTimeout(timer);
      request.abort();
    };
  }, [attempt, config, geometryKey, variantId]);

  useEffect(() => {
    viewer.current?.setLift(lift);
  }, [attempt, lift]);

  function choosePosition(id, position) {
    if (values[id] === position) return;
    if (id !== "lift") setStatus("loading");
    setValues((current) => ({ ...current, [id]: position }));
  }

  return (
    <div className="product-model" data-model-state={status}>
      <div className="product-model-stage">
        {!ready && photo && <img className="product-model-poster" src={photo.src} alt={photo.alt} decoding="async" />}
        <div className="product-model-canvas" ref={mount} style={{ visibility: ready ? "visible" : "hidden" }} />
        <div className="product-model-status" role="status" aria-live="polite">
          {status === "loading" && (ready ? "Actualizando…" : "Cargando vista 3D…")}
          {status === "error" && "La vista 3D no está disponible. Puedes seguir viendo el producto en la foto."}
        </div>
      </div>

      {controlsTarget && createPortal(
        <>
          {status === "error" && <button type="button" className="product-model-retry" onClick={() => setAttempt((current) => current + 1)}>Reintentar la vista 3D</button>}

          {ready && <>
            <CameraControls viewer={viewer.current} fabricLabel={config.fabricLabel} />
            <p className="product-model-hint">También puedes arrastrar para girar.</p>
            <div className="product-model-options">
              <div className="product-model-mechanisms">
                {config.controls.map((control) => (
                  <MechanismControl key={control.id} control={control} value={values[control.id]} onChange={(position) => choosePosition(control.id, position)} />
                ))}
              </div>
              {variant && (
                <div className="product-model-material">
                  <div className="product-model-fabric">
                    <span id="product-model-fabric-label">{config.variantLabel || "Tela"}</span>
                    <span className="product-model-fabric-field">
                      {variant.swatch && <img src={variant.swatch} alt="" width="48" height="48" decoding="async" />}
                      {config.variants.length > 1 ? (
                        <select aria-labelledby="product-model-fabric-label" value={variantId} onChange={(event) => {
                          setStatus("loading");
                          setVariantId(event.target.value);
                        }}>
                          {config.variants.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                        </select>
                      ) : <span className="product-model-fixed-fabric">{variant.label}</span>}
                    </span>
                  </div>
                  <p className="product-model-reference">{variant.reference || config.reference}</p>
                </div>
              )}
            </div>
          </>}
        </>,
        controlsTarget,
      )}
    </div>
  );
}
