import { HouseLine } from "@phosphor-icons/react";

const processSteps = [
  { title: "Asesoría", copy: "Revisamos la luz, la privacidad y cómo usas tu ventana." },
  { title: "Cotización", copy: "Preparamos una propuesta según el sistema, el material y el alcance." },
  { title: "Visita sin costo", copy: "Vamos con muestras y revisamos las condiciones de tu espacio." },
  { title: "Medición", copy: "Tomamos las medidas finales para fabricar a la medida." },
  { title: "Sistema y material", copy: "Confirmamos contigo el tejido, el accionamiento y el acabado." },
  { title: "Instalación", copy: "Instalamos, comprobamos el funcionamiento y te mostramos cómo usarlo." },
];

export function ProcessSection({ openAdvisorFor }) {
  return (
    <section className="process-v5" id="proceso" aria-labelledby="process-title">
      <div className="process-v5-shell">
        <header className="process-v5-intro">
          <span className="section-label">Cómo trabajamos</span>
          <h2 id="process-title">De la asesoría a la instalación.</h2>
          <p>La medida, el tejido y el accionamiento se confirman contigo antes de fabricar.</p>
          <div className="process-v5-visit">
            <HouseLine size={24} aria-hidden="true" />
            <div>
              <strong>Visita sin costo en Popayán</strong>
              <span>Revisamos tu ventana y las muestras en el lugar donde se van a instalar.</span>
            </div>
          </div>
          {openAdvisorFor ? (
            <button type="button" className="text-button" onClick={() => openAdvisorFor("Agendar visita sin costo")}>
              Solicitar visita sin costo
            </button>
          ) : <a className="text-button" href="#contacto">Solicitar visita sin costo</a>}
        </header>
        <ol className="process-v5-steps" aria-label="Seis pasos del servicio de HomeEasy">
          {processSteps.map(({ title, copy }, index) => (
            <li className={`process-v5-step${index === 2 ? " is-visit" : ""}`} key={title}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className="process-v5-step-copy">
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
