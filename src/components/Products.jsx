import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, CaretDown, CaretRight, Check, List, ShareNetwork, X,
} from "@phosphor-icons/react";
import { products, productIds } from "../data/products.js";
import { catalogRooms } from "../data/catalogRooms.js";
import { catalogPhotos } from "../data/catalogPhotos.js";
import { featuredCatalogFabrics } from "../data/catalogFabrics.js";
import { CatalogPhotoGallery } from "./CatalogPhotoGallery.jsx";
import { productModelLoaders } from "../catalog3d/productModelLoaders.js";
import { getAdjacentProductId } from "./catalogNavigation.js";
import { getCatalogProductId, replaceCatalogProductUrl, productPath } from "../productRouting.js";
import { restoreHomeMetadata, syncProductMetadata, PUBLIC_ORIGIN } from "../productMetadata.js";

const filters = [
  ["todos", "Todos"], ["luz", "Filtrar luz"], ["oscuridad", "Oscurecer"],
  ["grandes", "Ventanales"], ["decorar", "Decorar"], ["termico", "Aislar calor"],
];
const productIdFromCurrentLocation = () =>
  typeof window === "undefined" ? null : getCatalogProductId(window.location, productIds);

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  if (!copied) throw new Error("Copy command unavailable");
}

export function Products({ openAdvisorFor, selectionRequest }) {
  const [filter, setFilter] = useState("todos");
  const [selectedId, setSelectedId] = useState(() => productIdFromCurrentLocation() || products[0].id);
  const [showDetails, setShowDetails] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [shareFallbackUrl, setShareFallbackUrl] = useState("");
  const shareStatusTimer = useRef(null);
  const catalogNav = useRef(null);
  const productExplorer = useRef(null);
  const picker = useRef(null);
  const pickerTrigger = useRef(null);

  const chooseProduct = useCallback((id, { syncUrl = true } = {}) => {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    setSelectedId(id);
    setShowDetails(false);
    setShareFallbackUrl("");
    setShareStatus("");
    if (syncUrl) replaceCatalogProductUrl(window, id);
    if (productIdFromCurrentLocation() === id) syncProductMetadata(product);
  }, []);

  useEffect(() => {
    const id = productIdFromCurrentLocation();
    if (!id) return undefined;
    if (window.location.pathname !== productPath(id) || new URLSearchParams(window.location.search).has("producto")) {
      chooseProduct(id);
    }

    const root = document.documentElement;
    root.classList.add("is-product-direct-entry");
    let secondFrame;
    let lastEntryScroll;
    let interacted = false;
    const markInteraction = () => { interacted = true; };
    const entryEvents = ["pointerdown", "keydown", "wheel"];
    for (const type of entryEvents) window.addEventListener(type, markInteraction, { capture: true, passive: true });
    const releaseEntry = () => {
      root.classList.remove("is-product-direct-entry");
      for (const type of entryEvents) window.removeEventListener(type, markInteraction, true);
    };
    const jumpToProduct = () => {
      const target = catalogNav.current;
      const hasMoved = lastEntryScroll != null && Math.abs(window.scrollY - lastEntryScroll) > 4;
      if (!target || interacted || hasMoved) return;
      const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
      window.scrollTo({ top: Math.max(top, 0), behavior: "auto" });
      lastEntryScroll = window.scrollY;
    };
    const frame = window.requestAnimationFrame(() => {
      jumpToProduct();
      secondFrame = window.requestAnimationFrame(jumpToProduct);
    });
    const settleTimer = window.setTimeout(jumpToProduct, 240);
    const releaseTimer = window.setTimeout(releaseEntry, 420);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(settleTimer);
      window.clearTimeout(releaseTimer);
      releaseEntry();
    };
  }, [chooseProduct]);

  useEffect(() => () => window.clearTimeout(shareStatusTimer.current), []);
  useEffect(() => {
    if (!selectionRequest?.productId) return undefined;
    setFilter("todos");
    chooseProduct(selectionRequest.productId);
    const frame = window.requestAnimationFrame(() => productExplorer.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [selectionRequest, chooseProduct]);

  useEffect(() => {
    const syncFromLocation = () => {
      const id = productIdFromCurrentLocation();
      if (!id) {
        restoreHomeMetadata();
        return;
      }
      setFilter("todos");
      chooseProduct(id, { syncUrl: false });
    };
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [chooseProduct]);

  const selected = products.find((product) => product.id === selectedId) || products[0];
  const position = products.indexOf(selected);
  const previousProduct = getAdjacentProductId(products, selected.id, -1);
  const nextProduct = getAdjacentProductId(products, selected.id, 1);
  const room = catalogRooms[selected.id];
  const photos = catalogPhotos[selected.id];
  const fabrics = featuredCatalogFabrics(selected.id);
  const chooseableProducts = filter === "todos" ? products : products.filter((product) => product.filters.includes(filter));
  const loadModels = productModelLoaders[selected.id];

  function announceShareStatus(message) {
    window.clearTimeout(shareStatusTimer.current);
    setShareStatus(message);
    shareStatusTimer.current = window.setTimeout(() => setShareStatus(""), 4200);
  }

  async function shareSelectedProduct() {
    const url = PUBLIC_ORIGIN + productPath(selected.id);
    setShareFallbackUrl("");
    const shareData = { title: selected.name + " en Popayán | HomeEasy", text: "Mira " + selected.name + " en HomeEasy Popayán.", url };
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
        try {
          await navigator.share(shareData);
          announceShareStatus("Opciones para compartir abiertas.");
          return;
        } catch (error) {
          if (error?.name === "AbortError") return;
        }
      }
      await copyText(url);
      announceShareStatus("Enlace copiado. Ya puedes enviarlo.");
    } catch {
      setShareFallbackUrl(url);
      announceShareStatus("Selecciona y copia este enlace para compartir el producto.");
    }
  }

  function openPicker() {
    picker.current.showModal();
  }

  function chooseFromPicker(event, id) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooseProduct(id);
    picker.current.close();
  }

  return (
    <section className="products section-shell" id="productos" aria-labelledby="catalog-title">
      <header className="section-heading editorial-heading catalog-entry-heading">
        <h2 id="catalog-title">Persianas para tu espacio.</h2>
        <p>Mira cómo se ven en casa y elige según la luz, la privacidad y el tipo de ventana.</p>
      </header>

      <div className="catalog-browse" ref={catalogNav}>
        <button
          className="catalog-open-picker"
          type="button"
          ref={pickerTrigger}
          onClick={openPicker}
          aria-haspopup="dialog"
          aria-controls="catalog-product-picker"
        >
          <List size={21} /> Cambiar sistema <CaretDown size={14} />
        </button>
        <div className="catalog-sequence" aria-label="Recorrer los sistemas">
          <button type="button" aria-label="Sistema anterior" onClick={() => chooseProduct(previousProduct)}><ArrowLeft size={20} /></button>
          <span role="status" aria-live="polite" aria-atomic="true"><span className="visually-hidden">{selected.name}, </span>{position + 1} de {products.length}</span>
          <button type="button" aria-label="Sistema siguiente" onClick={() => chooseProduct(nextProduct)}><ArrowRight size={20} /></button>
        </div>
      </div>

      <dialog
        className="catalog-product-picker"
        id="catalog-product-picker"
        ref={picker}
        aria-labelledby="catalog-product-picker-title"
        onClose={() => pickerTrigger.current?.focus({ preventScroll: true })}
        onClick={(event) => { if (event.target === event.currentTarget) picker.current.close(); }}
      >
        <div className="catalog-picker-content">
          <header className="catalog-picker-heading">
            <h3 id="catalog-product-picker-title">Elige un sistema</h3>
            <button type="button" aria-label="Cerrar selector de sistemas" onClick={() => picker.current.close()}><X size={23} /></button>
          </header>
          <div className="catalog-picker-filters" role="group" aria-label="Filtrar productos por necesidad">
            {filters.map(([value, label]) => (
              <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          <div className="catalog-picker-list">
            {chooseableProducts.map((product) => (
              <a
                className="catalog-product"
                key={product.id}
                href={productPath(product.id)}
                onClick={(event) => chooseFromPicker(event, product.id)}
                aria-current={product.id === selected.id ? "page" : undefined}
              >
                <span><strong>{product.name}</strong><small>{product.tag}</small></span>
                {product.id === selected.id ? <Check size={20} /> : <CaretRight size={17} />}
              </a>
            ))}
          </div>
        </div>
      </dialog>

      <article className="product-explorer" ref={productExplorer} tabIndex={-1} aria-labelledby="selected-product-title">
        <header className="product-detail-head">
          <h3 id="selected-product-title">{selected.name}</h3>
          <p>{room.description}</p>
        </header>

        <CatalogPhotoGallery key={selected.id + "-gallery"} product={selected} photos={photos} loadModels={loadModels} />

        <div className="product-detail">
          <div className="product-use">
            <h4>Dónde queda bien</h4>
            <p>{room.use}</p>
          </div>
          <button type="button" className="button" onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            openAdvisorFor({ kind: "product", productId: selected.id });
          }}>Cotizar {selected.name}</button>
          <div className="product-links">
            <button type="button" className="product-share-button" onClick={shareSelectedProduct}>
              <ShareNetwork size={19} /> Compartir este producto
            </button>
            <a className="text-button" href="#recomendador">Pregúntale a Hommy</a>
          </div>
          <p className="product-share-status" role="status">{shareStatus}</p>
          {shareFallbackUrl && (
            <div className="product-share-fallback">
              <label htmlFor="product-share-link">Enlace de {selected.name}</label>
              <input id="product-share-link" readOnly value={shareFallbackUrl} onFocus={(event) => event.currentTarget.select()} />
              <a href={shareFallbackUrl}>Abrir enlace del producto</a>
            </div>
          )}
        </div>

        <details className="product-resources" key={selected.id + "-resources"} onToggle={(event) => setShowDetails(event.currentTarget.open)}>
          <summary>Ficha técnica <CaretDown size={20} /></summary>
          {showDetails && (
            <div className="product-resources-content">
              <dl className="product-specs">
                <div><dt>Ideal para</dt><dd>{selected.ideal}</dd></div>
                <div><dt>Materiales</dt><dd>{selected.material}</dd></div>
                <div><dt>Accionamiento</dt><dd>{selected.control}</dd></div>
                <div><dt>{["sheer-elegance", "honeycell"].includes(selected.id) ? "Versiones disponibles" : "Sistema"}</dt><dd>{selected.system}</dd></div>
              </dl>
              <div className="product-source-material">
                {fabrics.length > 0 && (
                  <section className="product-fabric-samples" aria-labelledby="product-fabrics-title">
                    <h4 id="product-fabrics-title">Muestras de Pentagrama</h4>
                    <ul>
                      {fabrics.map((sample) => (
                        <li key={sample.id}>
                          <a href={sample.src} target="_blank" rel="noopener" aria-label={"Ampliar muestra " + sample.label}>
                            <img src={sample.src} alt="" loading="lazy" decoding="async" />
                            {sample.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <a className="text-button" href={room.source}>Ver ficha original de Pentagrama</a>
                {selected.media.filter((item) => item.type === "video").map((item) => (
                  <a className="text-button" href={"https://www.youtube.com/watch?v=" + item.id} key={item.id}>
                    Video oficial de Pentagrama <span>· {item.duration}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </details>
      </article>
    </section>
  );
}
