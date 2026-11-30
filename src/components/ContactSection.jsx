import {
  ArrowUpRight,
  CalendarCheck,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  WhatsappLogo,
} from "@phosphor-icons/react";

const WHATSAPP_NUMBER = "573334319374";
const whatsappUrl = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const mapsUrl = "https://www.google.com/maps/search/?api=1&query=Transversal+9+%23+6N-26+Popay%C3%A1n+Colombia";
const channels = [
  { label: "Instagram", href: "https://www.instagram.com/homeeasypopayan/", icon: InstagramLogo, weight: "regular" },
  { label: "Facebook", href: "https://www.facebook.com/homeeasypopayan/", icon: FacebookLogo, weight: "fill" },
];

export function ContactSection({ openAdvisorFor }) {
  return (
    <footer className="contact-v4" id="contacto" aria-labelledby="contact-title">
      <div className="contact-v4-shell">
        <div className="contact-v4-content">
          <header className="contact-v4-heading">
            <a className="contact-v4-wordmark" href="#inicio" aria-label="HomeEasy, volver al inicio">
              <img src="/assets/brand/triangulogold.png" width="38" height="42" alt="" aria-hidden="true" />
              <span><strong>HomeEasy</strong><small>PERSIANAS & PAPEL DE COLGADURA</small></span>
            </a>
            <h2 id="contact-title">Visítanos en Popayán.</h2>
            <p>Te ayudamos a elegir persianas y papel de colgadura. Cotizamos, medimos e instalamos en Popayán.</p>
            <div className="contact-v4-actions" data-nosnippet>
              <button type="button" className="button" onClick={() => openAdvisorFor("Cotizar proyecto")}>Cotizar proyecto</button>
              <button type="button" className="contact-v4-visit-cta" onClick={() => openAdvisorFor("Agendar visita sin costo")}>
                <CalendarCheck size={20} aria-hidden="true" /> Solicitar visita sin costo
              </button>
            </div>
            <a className="contact-v4-whatsapp-cta" href={whatsappUrl("Hola HomeEasy, quiero asesoría para mi proyecto en Popayán.")} target="_blank" rel="noreferrer" data-nosnippet>
              <WhatsappLogo size={22} weight="fill" aria-hidden="true" /> Hablar por WhatsApp
            </a>
          </header>
          <div className="contact-v4-directory">
            <address className="contact-v4-location">
              <MapPin size={24} aria-hidden="true" />
              <div>
                <span className="contact-v4-location-label">Encuéntranos</span>
                <strong>Transversal 9 # 6N-26</strong>
                <p>Popayán, Cauca</p>
                <a className="contact-v4-route" href={mapsUrl} target="_blank" rel="noreferrer">Cómo llegar <ArrowUpRight size={18} aria-hidden="true" /></a>
              </div>
            </address>
            <a className="contact-v4-phone" href="tel:+573334319374"><Phone size={22} aria-hidden="true" /> +57 333 431 9374</a>
            <nav className="contact-v4-channels" aria-label="Redes sociales de HomeEasy">
              {channels.map(({ label, href, icon: Icon, weight }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  <Icon size={24} weight={weight} aria-hidden="true" />
                  <span><small>{label}</small><strong>@homeeasypopayan</strong></span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </div>
        <div className="contact-v4-foot">
          <nav className="contact-v4-local-links" aria-label="Servicios HomeEasy en Popayán">
            <a href="/persianas-popayan/">Persianas en Popayán</a>
            <a href="/papel-de-colgadura-popayan/">Papel de colgadura en Popayán</a>
          </nav>
          <small>© {new Date().getFullYear()} HomeEasy</small>
        </div>
      </div>
    </footer>
  );
}
