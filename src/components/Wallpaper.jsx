export function Wallpaper({ openAdvisorFor }) {
  return (
    <section className="wallpaper section-shell" id="papel-tapiz">
      <div className="wallpaper-heading">
        <div>
          <h2>Papel de colgadura, un cambio que se nota.</h2>
        </div>
        <div className="wallpaper-lead">
          <p>Un patrón, una textura, una pared distinta. Te ayudamos a elegir el diseño y calcular la cantidad de papel para tu espacio.</p>
          <button type="button" className="text-button" onClick={() => openAdvisorFor({ kind: "wallpaper" })}>Pedir asesoría para elegir el papel</button>
        </div>
      </div>
      <div className="wallpaper-comparison" aria-label="Comparación del mismo ambiente antes y después de instalar papel de colgadura">
        <figure>
          <img src="/assets/wallpaper-room-before.jpg" alt="Sala con el muro liso antes de instalar papel de colgadura" loading="lazy" decoding="async" />
          <figcaption><span>ANTES</span><strong>Un ambiente sereno, pero visualmente plano.</strong></figcaption>
        </figure>
        <figure>
          <img src="/assets/wallpaper-room.jpg" alt="La misma sala después de instalar papel de colgadura botánico" loading="lazy" decoding="async" />
          <figcaption><span>DESPUÉS</span><strong>El patrón aporta textura, carácter y profundidad.</strong></figcaption>
        </figure>
      </div>
      <p className="wallpaper-source-note"><strong>CATÁLOGO PENTAGRAMA</strong><span>Colección Conceptos: referencias lavables, con buena resistencia a la luz y fáciles de retirar. La referencia y cantidad se confirman para cada muro.</span></p>
    </section>
  );
}
