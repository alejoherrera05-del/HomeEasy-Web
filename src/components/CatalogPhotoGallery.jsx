import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight, Cube, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import { ProductModel } from "../catalog3d/ProductModel.jsx";
import { catalogPhotoRoot } from "../data/catalogPhotos.js";

const imageUrl = (photo, size) => catalogPhotoRoot + photo.id + "-" + size + ".webp";
const roomSizes = "(max-width: 760px) calc(100vw - 40px), (max-width: 1440px) 56vw, 810px";

export function CatalogPhotoGallery({ product, photos, loadModels }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(null);
  const [modelControls, setModelControls] = useState(null);
  const viewport = useRef(null);
  const thumbnailRail = useRef(null);
  const modelThumbnail = useRef(null);
  const dialog = useRef(null);
  const zoomTrigger = useRef(null);
  const currentIndex = useRef(0);
  const modelStart = useRef({ values: photos[0].modelValues, variant: photos[0].modelVariant });
  const photo = photos[index];
  const viewCount = photos.length + Number(Boolean(loadModels));
  const modelActive = index === photos.length;
  const poster = { src: imageUrl(photos[0], photos[0].widths[Math.min(1, photos[0].widths.length - 1)]), alt: photos[0].alt };

  useEffect(() => {
    const track = viewport.current;
    const observer = new ResizeObserver(() => {
      const left = currentIndex.current * track.clientWidth;
      if (Math.abs(track.scrollLeft - left) > 1) track.scrollLeft = left;
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const rail = thumbnailRail.current;
    const selected = rail.children[Math.min(index, photos.length - 1)];
    const railBounds = rail.getBoundingClientRect();
    const selectedBounds = selected.getBoundingClientRect();
    if (selectedBounds.right > railBounds.right) {
      rail.scrollLeft += selectedBounds.right - railBounds.right + 4;
    } else if (selectedBounds.left < railBounds.left) {
      rail.scrollLeft -= railBounds.left - selectedBounds.left + 4;
    }
  }, [index, photos.length]);

  function setView(position) {
    currentIndex.current = position;
    const view = photos[position];
    if (view?.modelValues) modelStart.current.values = view.modelValues;
    if (view?.modelVariant) modelStart.current.variant = view.modelVariant;
    setIndex(position);
  }

  function goTo(position) {
    if (position < 0 || position >= viewCount) return;
    const track = viewport.current;
    track.scrollLeft = position * track.clientWidth;
    setView(position);
  }

  function syncScroll() {
    const track = viewport.current;
    if (!track.clientWidth) return;
    const position = Math.min(viewCount - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
    if (position !== currentIndex.current) setView(position);
  }

  function handleKeys(event) {
    if (!event.currentTarget.contains(event.target)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const position = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: viewCount - 1 }[event.key];
    if (position === undefined) return;
    event.preventDefault();
    if (position < 0 || position >= viewCount) return;
    const target = event.currentTarget === viewport.current
      ? viewport.current
      : position === photos.length ? modelThumbnail.current : thumbnailRail.current.children[position];
    target.focus({ preventScroll: true });
    goTo(position);
  }

  return (
    <div className="product-visual" aria-label={"Galería de " + product.name}>
      <div className="product-gallery-track" ref={viewport} onScroll={syncScroll}
        role="group" aria-label="Pasa de una vista a otra con las flechas" tabIndex={0} onKeyDown={handleKeys}>
        {photos.map((item, position) => (
          <div className="product-gallery-slide product-room" key={item.id} inert={index !== position} aria-hidden={index !== position}>
            <button
              type="button"
              className="product-media-frame"
              aria-label={"Ampliar imagen: " + item.label}
              aria-describedby={"catalog-desc-" + item.id}
              onClick={(event) => {
                zoomTrigger.current = event.currentTarget;
                setZoomed(item);
                dialog.current.showModal();
              }}
            >
              <img
                src={imageUrl(item, item.widths[Math.min(1, item.widths.length - 1)])}
                srcSet={item.widths.map((width) => imageUrl(item, width) + " " + width + "w").join(", ")}
                sizes={roomSizes}
                alt={item.alt}
                loading={position === index ? "eager" : "lazy"}
                fetchPriority={position === index ? "auto" : "low"}
                decoding="async"
                draggable={false}
              />
              <span className="product-photo-enlarge" aria-hidden="true"><MagnifyingGlassPlus size={21} /></span>
            </button>
            <span className="visually-hidden" id={"catalog-desc-" + item.id}>{item.alt}</span>
          </div>
        ))}
        {loadModels && (
          <div className="product-gallery-slide" inert={!modelActive} aria-hidden={!modelActive}>
            {modelActive && (
              <ProductModel productId={product.id} loadModels={loadModels} photo={poster}
                initialValues={modelStart.current.values} initialVariant={modelStart.current.variant} controlsTarget={modelControls} />
            )}
          </div>
        )}
      </div>

      <div className="product-gallery-bar">
        <p className="product-gallery-caption" aria-live="polite" aria-atomic="true">
          <span className="visually-hidden">Vista {index + 1} de {viewCount}. </span>
          <strong>{photo?.label || "Vista 3D"}</strong>
          <span className="product-gallery-credit">{photo ? "Visualización HomeEasy" : "Modelo interactivo"}</span>
        </p>
        <div className="product-gallery-arrows" role="group" aria-label="Recorrer las vistas">
          <button type="button" aria-label="Vista anterior" aria-disabled={index === 0} onClick={() => goTo(index - 1)}><CaretLeft size={20} /></button>
          <span aria-hidden="true">{index + 1}/{viewCount}</span>
          <button type="button" aria-label="Vista siguiente" aria-disabled={index === viewCount - 1} onClick={() => goTo(index + 1)}><CaretRight size={20} /></button>
        </div>
      </div>
      {photo?.caption && <p className="product-gallery-description">{photo.caption}</p>}

      <div className="product-gallery-thumbnails" role="group" aria-label={"Vistas de " + product.name} onKeyDown={handleKeys}>
        <div className="product-photo-selector" ref={thumbnailRail}>
          {photos.map((item, position) => (
            <button key={item.id} type="button" onClick={() => goTo(position)} aria-pressed={index === position}>
              <img src={imageUrl(item, "thumb")} alt="" width="96" height="64" loading="lazy" decoding="async" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        {loadModels && (
          <button type="button" className="product-model-thumbnail" ref={modelThumbnail} onClick={() => goTo(photos.length)} aria-pressed={modelActive}>
            <span className="product-model-thumb-icon" aria-hidden="true"><Cube size={29} weight="light" /></span>
            <span>Vista 3D</span>
          </button>
        )}
      </div>
      {loadModels && <div ref={setModelControls} />}

      <dialog
        className="product-photo-dialog"
        ref={dialog}
        aria-label={"Imagen de HomeEasy: " + (zoomed?.label || photo?.label || product.name)}
        onClose={() => {
          setZoomed(null);
          zoomTrigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
      >
        <button type="button" aria-label="Cerrar foto" onClick={() => dialog.current.close()}><X size={23} /></button>
        {zoomed && <img src={imageUrl(zoomed, zoomed.widths.at(-1))} alt={zoomed.alt} decoding="async" />}
      </dialog>
    </div>
  );
}
