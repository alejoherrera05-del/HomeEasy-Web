import { useEffect, useRef, useState } from "react";
import { List, X } from "@phosphor-icons/react";

function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="HomeEasy, inicio">
      <img src="/assets/brand/triangulogold.png" alt="" aria-hidden="true" />
      <span><strong>HomeEasy</strong><small>PERSIANAS & PAPEL DE COLGADURA</small></span>
    </a>
  );
}

export function Header({ openAdvisor }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  const links = [
    ["Persianas", "#productos"],
    ["Papel de colgadura", "#papel-tapiz"],
    ["Cómo trabajamos", "#proceso"],
  ];
  return (
    <header className="site-header">
      <Brand />
      <nav id="main-navigation" className={open ? "nav-open" : ""} aria-label="Navegación principal">
        {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <button className="button small" onClick={() => {
          if (open) toggleRef.current?.focus({ preventScroll: true });
          setOpen(false);
          openAdvisor();
        }}>Cotizar proyecto</button>
      </nav>
      <button ref={toggleRef} type="button" className="menu-button" onClick={() => setOpen(!open)} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="main-navigation">
        {open ? <X size={24} /> : <List size={24} />}
      </button>
    </header>
  );
}
