import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CaretRight, CheckCircle, List, PlayCircle, ShareNetwork, X } from "@phosphor-icons/react";
import { products, productIds } from "../data/products.js";
import { getAdjacentProductId } from "./catalogNavigation.js";
import { getCatalogProductId, replaceCatalogProductUrl, productPath } from "../productRouting.js";
import { restoreHomeMetadata, syncProductMetadata, PUBLIC_ORIGIN } from "../productMetadata.js";
const productUrl = (productId) => `${PUBLIC_ORIGIN}${productPath(productId)}`;
const productIdFromCurrentLocation = () => typeof window === "undefined" ? null : getCatalogProductId(window.location, productIds);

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
  const filters = [
    ["todos", "Todos"], ["luz", "Filtrar luz"], ["oscuridad", "Oscurecer"],
    ["grandes", "Grandes ventanales"], ["decorar", "Decorar"], ["termico", "Aislar calor"],
  ];
  const [filter, setFilter] = useState("todos");
  const [selectedId, setSelectedId] = useState(() => productIdFromCurrentLocation() || products[0].id);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [shareStatus, setShareStatus] = useState("");
  const [shareFallbackUrl, setShareFallbackUrl] = useState("");
  const shareStatusTimerRef = useRef(null);
  const productsRef = useRef(null);
  const productExplorerRef = useRef(null);
  const productPickerRef = useRef(null);
  const productPickerTriggerRef = useRef(null);
  const chooseProduct = useCallback((id, { syncUrl = true } = {}) => {
    if (!products.some((product) => product.id === id)) return;
    setSelectedId(id);
    setMediaIndex(0);
    setShareFallbackUrl("");
    setShareStatus("");
    if (syncUrl && typeof window !== "undefined") replaceCatalogProductUrl(window, id);
    if (getCatalogProductId(window.location, productIds) === id) syncProductMetadata(products.find((product) => product.id === id));
  }, []);
  useEffect(() => {
    const directProductId = productIdFromCurrentLocation();
    if (!directProductId) return undefined;

    // Resolve historical ?producto= links to the same route and metadata as
    // current product links, keeping unrelated campaign parameters intact.
    if (window.location.pathname !== productPath(directProductId)
      || new URLSearchParams(window.location.search).has("producto")) chooseProduct(directProductId);

    const root = document.documentElement;
    root.classList.add("is-product-direct-entry");
    const jumpToSelectedProduct = () => {
      const section = productsRef.current;
      const isMobile = window.matchMedia("(max-width: 760px)").matches;
      const targetSelector = isMobile
        ? ".catalog-mobile-selector"
        : ".product-explorer";
      const target = section?.querySelector(targetSelector) || section;
      if (!target) return;
      const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
      const entryGap = isMobile ? 0 : 12;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - entryGap;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "auto" });
    };
    const frame = window.requestAnimationFrame(() => {
      jumpToSelectedProduct();
      window.requestAnimationFrame(jumpToSelectedProduct);
    });
    const settleTimer = window.setTimeout(jumpToSelectedProduct, 240);
    const releaseTimer = window.setTimeout(() => root.classList.remove("is-product-direct-entry"), 420);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      window.clearTimeout(releaseTimer);
      root.classList.remove("is-product-direct-entry");
    };
  }, [chooseProduct]);
  useEffect(() => () => window.clearTimeout(shareStatusTimerRef.current), []);
  useEffect(() => {
    if (!selectionRequest?.productId) return undefined;
    setFilter("todos");
    chooseProduct(selectionRequest.productId);
    const frame = window.requestAnimationFrame(() => productExplorerRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [selectionRequest, chooseProduct]);
  useEffect(() => {
    const syncFromLocation = () => {
      const id = productIdFromCurrentLocation();
      if (!id) { restoreHomeMetadata(); return; }
      setFilter("todos");
      chooseProduct(id, { syncUrl: false });
    };
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [chooseProduct]);
  const visibleProducts = filter === "todos" ? products : products.filter((product) => product.filters.includes(filter));
  const selected = products.find((product) => product.id === selectedId) || products[0];
  const selectedVisibleIndex = Math.max(0, visibleProducts.findIndex((product) => product.id === selected.id));
  const previousVisibleProduct = visibleProducts[(selectedVisibleIndex - 1 + visibleProducts.length) % visibleProducts.length];
  const nextVisibleProduct = visibleProducts[(selectedVisibleIndex + 1) % visibleProducts.length];
  const announceShareStatus = (message) => {
    window.clearTimeout(shareStatusTimerRef.current);
    setShareStatus(message);
    shareStatusTimerRef.current = window.setTimeout(() => setShareStatus(""), 4200);
  };
  const shareSelectedProduct = async () => {
    const url = productUrl(selected.id);
    setShareFallbackUrl("");
    const shareData = {
      title: `${selected.name} en Popayán | HomeEasy`,
      text: `Mira ${selected.name} en HomeEasy Popayán.`,
      url,
    };

    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
        await navigator.share(shareData);
        announceShareStatus("Opciones para compartir abiertas.");
        return;
      }

      await copyText(url);
      announceShareStatus("Enlace copiado. Ya puedes enviarlo.");
    } catch (error) {
      if (error?.name === "AbortError") return;
      try {
        await copyText(url);
        announceShareStatus("Enlace copiado. Ya puedes enviarlo.");
      } catch {
        setShareFallbackUrl(url);
        announceShareStatus("Selecciona y copia este enlace para compartir el producto.");
      }
    }
  };
  const chooseFilter = (value) => {
    const nextProducts = value === "todos" ? products : products.filter((product) => product.filters.includes(value));
    setFilter(value);
    if (!nextProducts.some((product) => product.id === selectedId)) chooseProduct(nextProducts[0].id);
  };
  const changeMedia = (direction) => {
    setMediaIndex((current) => (current + direction + selected.media.length) % selected.media.length);
  };
  const moveProduct = (direction) => {
    if (visibleProducts.length < 2) return;
    const nextId = getAdjacentProductId(visibleProducts, selected.id, direction);
    if (nextId) chooseProduct(nextId);
  };
  const openProductPicker = (event) => {
    productPickerTriggerRef.current = event.currentTarget;
    const dialog = productPickerRef.current;
    if (typeof dialog?.showModal === "function") dialog.showModal();
    else dialog?.setAttribute("open", "");
  };
  const closeProductPicker = () => {
    const dialog = productPickerRef.current;
    if (typeof dialog?.close === "function") dialog.close();
    else {
      dialog?.removeAttribute("open");
      productPickerTriggerRef.current?.focus();
    }
  };
  const chooseProductFromPicker = (id) => {
    chooseProduct(id);
    closeProductPicker();
  };
  const activeMedia = selected.media[mediaIndex];
  const photoCount = selected.media.filter((item) => item.type === "image").length;
  const videoCount = selected.media.filter((item) => item.type === "video").length;

  return (
    <section
      className="products section-shell"
      id="productos"
      ref={productsRef}
    >
      <div className="section-heading editorial-heading split-heading catalog-entry-heading">
        <div><h2>Persianas para tu espacio.</h2></div>
        <p>Compara 12 sistemas según la luz, la privacidad y el tipo de ventana.</p>
      </div>

      <div className="product-filters" role="group" aria-label="Filtrar productos por necesidad">
        {filters.map(([value, label]) => (
          <button type="button" key={value} className={filter === value ? "active" : ""} onClick={() => chooseFilter(value)} aria-pressed={filter === value}>{label}</button>
        ))}
      </div>

      <div className="catalog-mobile-selector" aria-label="Sistema seleccionado">
        <button
          type="button"
          className="catalog-mobile-current"
          onClick={openProductPicker}
          aria-haspopup="dialog"
          aria-controls="catalog-product-picker"
        >
          <span>{selected.tag}</span>
          <strong>{selected.name}</strong>
        </button>
        <div className="catalog-mobile-position">
          <span role="status" aria-live="polite" aria-atomic="true"><span className="visually-hidden">{selected.name}, </span>{selectedVisibleIndex + 1} de {visibleProducts.length}</span>
          <div>
            <button type="button" onClick={() => moveProduct(-1)} disabled={visibleProducts.length < 2} aria-label={`Sistema anterior: ${previousVisibleProduct?.name ?? selected.name}`}><ArrowLeft size={19} /></button>
            <button type="button" onClick={() => moveProduct(1)} disabled={visibleProducts.length < 2} aria-label={`Sistema siguiente: ${nextVisibleProduct?.name ?? selected.name}`}><ArrowRight size={19} /></button>
          </div>
        </div>
        <button
          type="button"
          className="catalog-mobile-change"
          onClick={openProductPicker}
          aria-haspopup="dialog"
          aria-controls="catalog-product-picker"
        >
          <List size={17} /> Cambiar sistema
        </button>
      </div>

      <dialog
        className="catalog-product-picker"
        id="catalog-product-picker"
        ref={productPickerRef}
        aria-labelledby="catalog-product-picker-title"
        onClose={() => productPickerTriggerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeProductPicker();
        }}
      >
        <div className="catalog-product-picker-sheet">
          <header>
            <div><span>Familias disponibles</span><h3 id="catalog-product-picker-title">Elige un sistema</h3></div>
            <button type="button" onClick={closeProductPicker} aria-label="Cerrar selector de sistemas"><X size={22} /></button>
          </header>
          <div className="catalog-product-picker-list">
            {visibleProducts.map((product) => (
              <button
                type="button"
                key={product.id}
                onClick={() => chooseProductFromPicker(product.id)}
                aria-current={selected.id === product.id ? "true" : undefined}
              >
                <span><small>{product.tag}</small><strong>{product.name}</strong></span>
                {selected.id === product.id ? <CheckCircle size={21} weight="fill" /> : <CaretRight size={18} />}
              </button>
            ))}
          </div>
        </div>
      </dialog>

      <div className="catalog-layout">
        <aside className="catalog-list" aria-label="Familias de producto">
          <div className="catalog-count"><span>{String(visibleProducts.length).padStart(2, "0")}</span> soluciones para comparar</div>
          <div className="catalog-scroll">
            {visibleProducts.map((product) => (
              <a
                key={product.id}
                href={productPath(product.id)}
                className={`catalog-product ${selected.id === product.id ? "selected" : ""}`}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  chooseProduct(product.id);
                }}
                aria-current={selected.id === product.id ? "page" : undefined}
              >
                <img src={product.media.find((item) => item.type === "image")?.src} alt="" loading="lazy" decoding="async" />
                <span><small>{product.tag}</small><strong>{product.name}</strong></span>
                <CaretRight size={17} />
              </a>
            ))}
          </div>
        </aside>

        <article className="product-explorer" ref={productExplorerRef} tabIndex={-1} aria-labelledby="selected-product-title">
          <div className="product-gallery">
            <div className="product-media-frame">
              {activeMedia.type === "image" ? (
                <img src={activeMedia.src} alt={activeMedia.alt} loading="lazy" decoding="async" />
              ) : (
                <div className="video-slide">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeMedia.id}?rel=0`}
                    title={`${selected.name}: ${activeMedia.title}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                  <p><span>Video oficial Pentagrama</span><strong>{activeMedia.title}</strong><small>{activeMedia.duration}</small></p>
                </div>
              )}
            </div>
            {selected.media.length > 1 && <div className="gallery-controls">
              <button onClick={() => changeMedia(-1)} aria-label="Contenido anterior"><ArrowLeft size={18} /></button>
              <span>{mediaIndex + 1} / {selected.media.length}</span>
              <button onClick={() => changeMedia(1)} aria-label="Contenido siguiente"><ArrowRight size={18} /></button>
            </div>}
            <div className="gallery-meta">
              <strong>{activeMedia.label}</strong>
              <span>{photoCount} {photoCount === 1 ? "foto" : "fotos"}{videoCount ? ` · ${videoCount} video oficial` : ""}</span>
            </div>
            <div className="media-thumbnails" aria-label={`Galería de ${selected.name}`}>
              {selected.media.map((item, index) => (
                <button
                  key={item.type === "image" ? item.src : item.id}
                  className={index === mediaIndex ? "active" : ""}
                  onClick={() => setMediaIndex(index)}
                  aria-label={item.type === "image" ? `Ver ${item.label}` : `Reproducir ${item.title}`}
                  aria-pressed={index === mediaIndex}
                >
                  {item.type === "image" ? <img src={item.src} alt="" loading="lazy" decoding="async" /> : <span className="video-thumb"><PlayCircle size={24} weight="fill" /><small>{item.duration}</small></span>}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="product-detail">
            <div className="product-detail-head">
              <p className="product-kind">{selected.tag}</p>
              <h3 id="selected-product-title">{selected.name}</h3>
              <p>{selected.short}</p>
            </div>
            <dl className="product-specs">
              <div><dt>Ideal para</dt><dd>{selected.ideal}</dd></div>
              <div><dt>Materiales</dt><dd>{selected.material}</dd></div>
              <div><dt>Accionamiento</dt><dd>{selected.control}</dd></div>
              <div><dt>{["sheer-elegance", "honeycell"].includes(selected.id) ? "Versiones disponibles" : "Sistema"}</dt><dd>{selected.system}</dd></div>
            </dl>
            <div className="product-detail-actions">
              <div className="product-primary-actions">
                <button type="button" className="button" onClick={() => openAdvisorFor({ kind: "product", productId: selected.id })}>Cotizar {selected.name}</button>
              </div>
              <button type="button" className="product-share-button" onClick={shareSelectedProduct}>
                <ShareNetwork size={18} weight="bold" /> Compartir este producto
              </button>
              <p className="product-share-status" role="status" aria-live="polite">{shareStatus}</p>
              {shareFallbackUrl && <div className="product-share-fallback"><label htmlFor="product-share-link">Enlace de {selected.name}</label><input id="product-share-link" readOnly value={shareFallbackUrl} onFocus={(event) => event.currentTarget.select()} /><a href={shareFallbackUrl}>Abrir enlace del producto</a></div>}
              <a className="text-button" href="#recomendador">¿No sabes si es para ti? Pregúntale a Hommy</a>
            </div>
          </div>
        </article>
      </div>

      <p className="catalog-source">Información de sistemas y materiales basada en las fichas técnicas oficiales de Pentagrama. La medida final y compatibilidad se validan en visita técnica.</p>
    </section>
  );
}
