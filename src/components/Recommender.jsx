import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CaretRight, CheckCircle } from "@phosphor-icons/react";
import HommyLayered from "./HommyLayered.jsx";
import { getHommyInteractionTiming, scheduleHommyAnswer } from "./hommyInteraction.js";
import { REDUCED_MOTION_QUERY } from "../motionSupport.js";
import { recommenderQuestions, getRecommenderFlow, emptyRecommenderAnswers, scoreRecommendations, suggestedControl, movementSummary, recommendationReasons } from "../recommender/model.js";
const HOMMY_MOBILE_VIEWPORT_QUERY = "(max-width: 760px), (max-width: 900px) and (max-height: 650px) and (hover: none) and (pointer: coarse)";

const HOMMY_INITIAL_MESSAGE = "Hola, soy Hommy. Vamos a encontrar algo que de verdad encaje contigo.";
const HOMMY_THINKING_MESSAGE = "Dame un segundo… estoy cruzando todo lo que me contaste.";
const HOMMY_COMPLETE_MESSAGE = "¡Ya lo tengo! Encontré una opción que encaja contigo.";
const HOMMY_MOBILE_INITIAL_MESSAGE = "Soy Hommy. Elijamos juntos.";
const HOMMY_MOBILE_THINKING_MESSAGE = "Estoy cruzando tus respuestas.";
const HOMMY_MOBILE_COMPLETE_MESSAGE = "Listo. Encontré una opción para ti.";
const getInitialHommyMessage = () => (
  typeof window !== "undefined" && window.matchMedia(HOMMY_MOBILE_VIEWPORT_QUERY).matches
    ? HOMMY_MOBILE_INITIAL_MESSAGE
    : HOMMY_INITIAL_MESSAGE
);

const hommyReplies = {
  space: {
    living: "Mmm, una sala o comedor. Aquí la luz y la comodidad van de la mano.",
    bedroom: "Perfecto, una habitación. Vamos a cuidar mucho el descanso y la privacidad.",
    work: "Bien, una oficina o estudio. Tendré muy en cuenta el reflejo y la luz de trabajo.",
    wet: "Entiendo, cocina o baño. Entonces la humedad y la limpieza importan bastante.",
    door: "Ah, es una salida al balcón o terraza. Necesitamos algo cómodo para pasar.",
  },
  opening: {
    fixed: "Perfecto, el vidrio no se abre. Eso nos da bastante libertad para elegir.",
    sliding: "Bien, se desliza hacia un lado. Voy a cuidar que la solución no estorbe su recorrido.",
    hinged: "Entiendo, gira como una puerta. Tendremos que dejar libre su apertura.",
    curve: "Interesante, tiene curva o esquina. Buscaré un sistema que acompañe esa forma.",
    inclined: "Ya veo, está inclinada. Necesitamos una solución que trabaje bien con ese ángulo.",
    unknown: "No pasa nada. Mantendré abiertas las opciones hasta poder verla.",
  },
  passage: {
    yes: "Perfecto, también es una salida. Priorizaré algo que deje el paso libre.",
    no: "Entendido, solo la corres para abrir o ventilar. Tenemos más alternativas.",
  },
  size: {
    compact: "Perfecto, es más bien pequeña. Podemos resolverla sin cargar visualmente el espacio.",
    medium: "Bien, es de tamaño normal. Hay varias soluciones que pueden funcionarte.",
    large: "Mmm, ocupa gran parte de la pared. Necesitamos estabilidad y una presencia bien cuidada.",
    floor: "Ah, va de piso a techo. Buscaré algo elegante y fácil de manejar.",
    unknown: "Tranquilo, la medida exacta la confirmamos durante la visita.",
  },
  need: {
    "soft-light": "Entiendo, quieres bajar la intensidad sin apagar el espacio.",
    darkness: "Perfecto, necesitas oscuridad de verdad. Voy a priorizar un mejor cierre de luz.",
    privacy: "Claro, quieres sentir privacidad sin pensar en quién mira desde afuera.",
    heat: "Ya veo, el sol está calentando o reflejando demasiado. Buscaré mejor control solar.",
    view: "Perfecto, quieres protegerte del sol sin renunciar a la vista.",
    "easy-clean": "Entiendo, necesitas algo resistente y fácil de mantener.",
  },
  privacyMode: {
    light: "Perfecto, privacidad con luz suave. No hace falta oscurecer para sentirte tranquilo.",
    flexible: "Me gusta esa idea: poder elegir entre vista y privacidad según el momento.",
    opaque: "Entendido, prefieres cerrar la vista por completo y sentir más reserva.",
  },
  style: {
    minimal: "Perfecto, algo limpio y discreto que se integre sin llamar demasiado la atención.",
    textile: "Bien, buscas una sensación más suave y cálida, como una cortina.",
    decorative: "Ah, quieres que también vista el espacio. Tendré en cuenta textura y presencia.",
    technical: "Entendido, primero la función: práctica, resistente y sencilla de cuidar.",
  },
  budget: {
    practical: "Claro, cuidemos el presupuesto y resolvamos bien lo esencial.",
    balanced: "Perfecto, busquemos equilibrio entre diseño, uso y durabilidad.",
    premium: "Bien, podemos explorar mejores acabados y más posibilidades.",
    unknown: "Sin problema. Primero te mostraré opciones claras para que compares.",
  },
  control: {
    manual: "Perfecto, prefieres algo sencillo y directo, sin complicaciones.",
    motorized: "Entendido, quieres comodidad con control o desde el celular.",
    compare: "Muy bien, compararemos manual y motorizada para que decidas con calma.",
    unknown: "No pasa nada. Te recomendaré el manejo que tenga más sentido para tu espacio.",
  },
};

const hommyMobileReplies = {
  space: {
    living: "Sala o comedor: luz y comodidad.",
    bedroom: "Habitación: descanso y privacidad.",
    work: "Oficina: menos reflejo al trabajar.",
    wet: "Cocina o baño: limpieza y humedad.",
    door: "Salida exterior: dejaremos libre el paso.",
  },
  opening: {
    fixed: "Vidrio fijo: más libertad para elegir.",
    sliding: "Corrediza: cuidaremos su recorrido.",
    hinged: "Hoja abatible: respetaremos el giro.",
    curve: "Curva o esquina: buscaremos compatibilidad.",
    inclined: "Inclinada: seguiremos el ángulo.",
    unknown: "Lo confirmamos en la visita.",
  },
  passage: {
    yes: "Es una salida: el paso queda libre.",
    no: "Solo ventana: tenemos más opciones.",
  },
  size: {
    compact: "Pequeña: evitaremos cargar el espacio.",
    medium: "Tamaño normal: hay varias opciones.",
    large: "Ventanal grande: importa la estabilidad.",
    floor: "Piso a techo: uso fácil y elegante.",
    unknown: "La medida se confirma en la visita.",
  },
  need: {
    "soft-light": "Luz intensa: la graduaremos.",
    darkness: "Buscaremos oscuridad de verdad.",
    privacy: "Privacidad sin sentirte expuesto.",
    heat: "Controlaremos calor y reflejo.",
    view: "Filtraremos sol sin perder la vista.",
    "easy-clean": "Priorizaremos limpieza sencilla.",
  },
  privacyMode: {
    light: "Privacidad con luz suave.",
    flexible: "Vista o privacidad según el momento.",
    opaque: "Cerraremos la vista por completo.",
  },
  style: {
    minimal: "Limpio y discreto.",
    textile: "Suave y cálido, como una cortina.",
    decorative: "Textura y presencia en el espacio.",
    technical: "Función y mantenimiento sencillo.",
  },
  budget: {
    practical: "Resolveremos bien lo esencial.",
    balanced: "Equilibrio entre diseño y uso.",
    premium: "Más acabados y posibilidades.",
    unknown: "Primero compararemos opciones.",
  },
  control: {
    manual: "Manejo manual, sencillo y directo.",
    motorized: "Comodidad con control o celular.",
    compare: "Compararemos manual y motorizada.",
    unknown: "Elegiremos el manejo más conveniente.",
  },
};

function HommyTestGuide({ state, message, reaction }) {
  return (
    <div className={`hommy-test-guide is-${state}`}>
      <span className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">Hommy: {message}</span>
      <div className="hommy-motion-stage" aria-hidden="true">
        <div className="hommy-character">
          <HommyLayered reaction={reaction} />
        </div>
      </div>
      <div className="hommy-motion-status" aria-hidden="true">
        <span aria-hidden="true" />
        <div><small>Hommy</small><strong key={message}>{message}</strong></div>
      </div>
    </div>
  );
}

export function Recommender({ onAnswersChange, onSelectProduct }) {
  const recommenderRef = useRef(null);
  const [handoffVisible, setHandoffVisible] = useState(
    () => typeof window !== "undefined" && window.location.hash === "#recomendador",
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(emptyRecommenderAnswers);
  const [done, setDone] = useState(false);
  const [answerPending, setAnswerPending] = useState(false);
  const [hommyState, setHommyState] = useState("listening");
  const [hommyMessage, setHommyMessage] = useState(getInitialHommyMessage);
  const [hommyReaction, setHommyReaction] = useState({ sequence: 0, type: "write", progress: 0 });
  const resultRef = useRef(null);
  const questionHeadingRef = useRef(null);
  const pendingQuestionFocus = useRef(false);
  const hommyMotionTimers = useRef([]);
  const interactionLocked = useRef(false);
  const reactionSequence = useRef(0);
  const reactionBusyUntil = useRef(0);
  const pendingReaction = useRef(null);
  const pendingReactionTimer = useRef(null);
  const questionFlow = useMemo(() => getRecommenderFlow(answers), [answers]);
  const safeStep = Math.min(step, questionFlow.length - 1);
  const current = questionFlow[safeStep];
  const recommendations = useMemo(() => scoreRecommendations(answers), [answers]);
  const primary = recommendations[0];
  const alternatives = recommendations.slice(1, 3);
  const reasons = done ? recommendationReasons(primary, answers) : [];

  useEffect(() => { onAnswersChange?.(answers); }, [answers, onAnswersChange]);

  useEffect(() => {
    const section = recommenderRef.current;
    if (!section) return undefined;
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const directEntry = window.location.hash === "#recomendador";
    if (directEntry || reducedMotion || typeof window.IntersectionObserver !== "function") {
      setHandoffVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      setHandoffVisible(true);
      observer.disconnect();
    }, { rootMargin: "0px 0px -24px", threshold: 0.02 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!done || !resultRef.current) return;
    resultRef.current.focus({ preventScroll: true });
  }, [done]);

  useEffect(() => {
    if (done || !pendingQuestionFocus.current) return;
    pendingQuestionFocus.current = false;
    const heading = questionHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
  }, [done, step]);

  useEffect(() => {
    if (step !== safeStep) setStep(safeStep);
  }, [safeStep, step]);

  useEffect(() => () => {
    hommyMotionTimers.current.forEach(clearTimeout);
    if (pendingReactionTimer.current) clearTimeout(pendingReactionTimer.current);
  }, []);

  const clearHommyMotion = () => {
    hommyMotionTimers.current.forEach(clearTimeout);
    hommyMotionTimers.current = [];
  };

  const cancelPendingReaction = () => {
    if (pendingReactionTimer.current) clearTimeout(pendingReactionTimer.current);
    pendingReactionTimer.current = null;
    pendingReaction.current = null;
    reactionBusyUntil.current = 0;
  };

  const requestHommyReaction = (type, progressValue, duration) => {
    const emit = (reaction) => {
      reactionSequence.current += 1;
      setHommyReaction({ ...reaction, sequence: reactionSequence.current });
    };
    const now = window.performance.now();

    if (now >= reactionBusyUntil.current) {
      emit({ type, progress: progressValue });
      reactionBusyUntil.current = now + duration;
      return;
    }

    pendingReaction.current = { type, progress: progressValue, duration };
    if (pendingReactionTimer.current) clearTimeout(pendingReactionTimer.current);
    pendingReactionTimer.current = setTimeout(() => {
      const reaction = pendingReaction.current;
      pendingReaction.current = null;
      pendingReactionTimer.current = null;
      if (!reaction) return;
      emit(reaction);
      reactionBusyUntil.current = window.performance.now() + reaction.duration;
    }, Math.max(0, reactionBusyUntil.current - now));
  };

  const acknowledgeAnswer = (isFinalAnswer, reply, timing, mobile) => {
    clearHommyMotion();
    setHommyState("noting");
    setHommyMessage(reply);
    hommyMotionTimers.current.push(...scheduleHommyAnswer({
      isFinalAnswer,
      timing,
      onAdvance: () => {
        if (!isFinalAnswer) {
          pendingQuestionFocus.current = true;
          setStep((currentStep) => currentStep + 1);
          return;
        }
        setHommyState("thinking");
        setHommyMessage(mobile ? HOMMY_MOBILE_THINKING_MESSAGE : HOMMY_THINKING_MESSAGE);
        setDone(true);
      },
      onUnlock: () => {
        if (!isFinalAnswer) setHommyState("listening");
        setAnswerPending(false);
        interactionLocked.current = false;
      },
      onReactionComplete: () => {
        if (!isFinalAnswer) return;
        setHommyState("complete");
        setHommyMessage(mobile ? HOMMY_MOBILE_COMPLETE_MESSAGE : HOMMY_COMPLETE_MESSAGE);
      },
    }));
  };

  const choose = (value) => {
    if (interactionLocked.current) return;
    interactionLocked.current = true;
    const next = { ...answers, [current.key]: value };
    if (current.key === "opening" && value !== "sliding") next.passage = "";
    if (current.key === "need" && value !== "privacy") next.privacyMode = "";
    setAnswers(next);
    setAnswerPending(true);
    const nextFlow = getRecommenderFlow(next);
    const isFinalAnswer = safeStep === nextFlow.length - 1;
    const mobile = window.matchMedia(HOMMY_MOBILE_VIEWPORT_QUERY).matches;
    const reply = (mobile ? hommyMobileReplies : hommyReplies)[current.key]?.[value]
      ?? "Perfecto, lo tendré en cuenta.";
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const timing = getHommyInteractionTiming({
      reducedMotion,
      mobile,
    });
    requestHommyReaction(isFinalAnswer ? "success" : "write", Math.min(1, (safeStep + 1) / nextFlow.length), timing.reactionDuration);
    acknowledgeAnswer(isFinalAnswer, reply, timing, mobile);
  };
  const goBack = () => {
    if (interactionLocked.current) return;
    clearHommyMotion();
    cancelPendingReaction();
    interactionLocked.current = false;
    pendingQuestionFocus.current = true;
    setAnswerPending(false);
    setHommyState("listening");
    setHommyMessage(window.matchMedia(HOMMY_MOBILE_VIEWPORT_QUERY).matches
      ? "Claro. Revisemos la anterior."
      : "Claro, revisemos la respuesta anterior.");
    if (done) setDone(false);
    else setStep((currentStep) => Math.max(0, currentStep - 1));
  };
  const reset = () => {
    clearHommyMotion();
    cancelPendingReaction();
    interactionLocked.current = false;
    pendingQuestionFocus.current = true;
    setAnswerPending(false);
    setStep(0);
    setAnswers(emptyRecommenderAnswers());
    setDone(false);
    setHommyState("listening");
    setHommyMessage(getInitialHommyMessage());
    setHommyReaction({ sequence: 0, type: "write", progress: 0 });
  };
  const openProduct = (productId) => {
    onSelectProduct?.(productId);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector("#productos")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };
  const progress = done ? 100 : ((step + 1) / questionFlow.length) * 100;

  return (
    <section
      className={`recommender section-shell ${handoffVisible ? "is-handoff-visible" : ""}`}
      id="recomendador"
      ref={recommenderRef}
    >
      <div className="editorial-heading recommender-heading">
        <span className="section-label">Encuentra tu sistema</span>
        <h2>Hommy te ayuda a elegir.</h2>
        <p>Responde unas preguntas sobre tu ventana y te mostrará los sistemas que mejor encajan.</p>
      </div>
      <div className="recommender-card">
        <HommyTestGuide state={hommyState} message={hommyMessage} reaction={hommyReaction} />
        <div className="question-panel" aria-busy={answerPending}>
          <div className="quiz-progress" aria-hidden="true"><span style={{ "--progress": progress / 100 }} /></div>
          {!done ? <div className="question-step" key={current.key} data-question={current.key}>
            <div className="question-top"><span>{current.eyebrow}</span><small>{step + 1} de {questionFlow.length}</small></div>
            <h3 id={`recommender-question-${current.key}`} ref={questionHeadingRef} tabIndex="-1">{current.title}</h3>
            <div className="choice-grid choice-grid--compact-mobile" role="group" aria-labelledby={`recommender-question-${current.key}`}>
              {current.choices.map((choice) => (
                <button
                  type="button"
                  key={choice.value}
                  onClick={() => choose(choice.value)}
                  className={answers[current.key] === choice.value ? "selected" : ""}
                  aria-pressed={answers[current.key] === choice.value}
                  disabled={answerPending}
                >
                  <span><strong>{choice.label}</strong><small>{choice.detail}</small></span>
                  {answers[current.key] === choice.value ? <CheckCircle size={19} weight="fill" /> : <CaretRight size={18} />}
                </button>
              ))}
            </div>
            <div className="question-nav">
              {step > 0 && <button type="button" className="text-button" onClick={goBack} disabled={answerPending}><ArrowLeft size={15} /> Anterior</button>}
              <span>Menos de 2 minutos</span>
            </div>
          </div> : <div className="recommendation-result" ref={resultRef} tabIndex="-1" aria-live="polite">
            <div className="result-heading"><CheckCircle size={35} weight="fill" /><div><p className="eyebrow rose">{primary.preferenceFit ? "MEJOR COINCIDENCIA" : "OPCIÓN MÁS COMPATIBLE"}</p><h3>{primary.product.name}</h3></div></div>
            <p className="result-lede">{primary.product.short}</p>
            <div className="recommendation-facts">
              <div><small>Cómo deja libre la ventana</small><strong>{movementSummary(primary, answers)}</strong></div>
              <div><small>Cómo manejarla</small><strong>{suggestedControl(primary.product, answers)}</strong></div>
            </div>
            <ul className="fit-reasons">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            {alternatives.length > 0 && <div className="result-alternatives">
              <span>Otras opciones compatibles con tu ventana</span>
              <div>{alternatives.map(({ product }) => <button key={product.id} onClick={() => openProduct(product.id)}>{product.name}<CaretRight size={15} /></button>)}</div>
            </div>}
            {answers.space === "wet" && <p className="recommendation-note recommendation-note--material">Para cocina o baño, confirmaremos que el material elegido sea adecuado para la humedad y la limpieza de ese espacio.</p>}
            <p className="recommendation-note">Hommy separa el sistema que se mueve del tejido que controla la luz. La medida, el lado de recogida y el nivel real de oscuridad se confirman durante la visita.</p>
            <div className="result-actions"><button className="button" onClick={() => openProduct(primary.product.id)}>Conocer {primary.product.name}</button><button className="text-button" onClick={reset}>Repetir el test</button></div>
          </div>}
        </div>
      </div>
    </section>
  );
}
