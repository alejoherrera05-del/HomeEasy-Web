import { products } from "../data/products.js";

export const recommenderQuestions = {
  space: {
    key: "space", eyebrow: "EMPECEMOS POR TU CASA", title: "Cuéntame, ¿dónde está esa ventana?",
    choices: [
      { value: "living", label: "Sala o comedor", detail: "Un espacio que usas y compartes todos los días" },
      { value: "bedroom", label: "Habitación", detail: "Donde descansar y sentir privacidad importa más" },
      { value: "work", label: "Oficina o estudio", detail: "Para trabajar sin reflejos ni exceso de sol" },
      { value: "wet", label: "Cocina o baño", detail: "Hay humedad o necesitas limpiar con frecuencia" },
      { value: "door", label: "Salida al balcón o terraza", detail: "La ventana también puede ser una puerta" },
    ],
  },
  opening: {
    key: "opening", eyebrow: "AHORA MIREMOS LA VENTANA", title: "Cuando la abres, ¿qué hace la hoja?",
    choices: [
      { value: "fixed", label: "No se abre", detail: "Es un vidrio fijo" },
      { value: "sliding", label: "Se desliza hacia un lado", detail: "Una hoja pasa por delante de la otra" },
      { value: "hinged", label: "Gira como una puerta", detail: "Abre hacia dentro o hacia fuera" },
      { value: "curve", label: "Va en curva o hace esquina", detail: "El recorrido no es completamente recto" },
      { value: "inclined", label: "Está inclinada", detail: "La parte superior o inferior va en diagonal" },
      { value: "unknown", label: "No sabría decirte", detail: "No pasa nada; dejamos varias opciones abiertas" },
    ],
  },
  passage: {
    key: "passage", eyebrow: "UNA PREGUNTA IMPORTANTE", title: "¿También pasan personas por ahí?",
    choices: [
      { value: "yes", label: "Sí, es una salida", detail: "La usamos para ir al balcón, terraza o patio" },
      { value: "no", label: "No, solo es una ventana", detail: "La corremos para abrirla o ventilar" },
    ],
  },
  size: {
    key: "size", eyebrow: "SIN NECESITAR UNA CINTA MÉTRICA", title: "¿Cómo describirías su tamaño?",
    choices: [
      { value: "compact", label: "Más bien pequeña", detail: "Una ventana de una sola hoja o hasta 1,50 m aprox." },
      { value: "medium", label: "De tamaño normal", detail: "Entre 1,50 y 3 m aprox." },
      { value: "large", label: "Ocupa gran parte de la pared", detail: "Más de 3 m de ancho" },
      { value: "floor", label: "Va de piso a techo", detail: "Es un ventanal alto o una salida" },
      { value: "unknown", label: "No tengo idea", detail: "La medida exacta se confirma en la visita" },
    ],
  },
  need: {
    key: "need", eyebrow: "LO QUE QUIERES CAMBIAR", title: "¿Qué te incomoda más hoy?",
    choices: [
      { value: "soft-light", label: "Entra demasiada luz", detail: "Quiero poder graduarla sin dejar el espacio oscuro" },
      { value: "darkness", label: "No logro oscurecer", detail: "Necesito descansar, ver TV o dormir mejor" },
      { value: "privacy", label: "Me pueden ver desde afuera", detail: "Quiero sentirme tranquilo dentro de casa" },
      { value: "heat", label: "Entra mucho calor o reflejo", detail: "El sol calienta o molesta en las pantallas" },
      { value: "view", label: "No quiero perder la vista", detail: "Quiero filtrar el sol y seguir viendo hacia afuera" },
      { value: "easy-clean", label: "Se ensucia o moja con facilidad", detail: "Prefiero algo resistente y sencillo de cuidar" },
    ],
  },
  privacyMode: {
    key: "privacyMode", eyebrow: "PRIVACIDAD NO SIEMPRE ES OSCURIDAD", title: "Cuando la cierres, ¿quieres que siga entrando claridad?",
    choices: [
      { value: "light", label: "Sí, quiero luz suave", detail: "Que no se vea hacia adentro, pero que el lugar siga claro" },
      { value: "flexible", label: "Quiero poder elegir", detail: "A veces vista, a veces privacidad" },
      { value: "opaque", label: "Prefiero que cierre la vista", detail: "La prioridad es sentir el espacio más reservado" },
    ],
  },
  style: {
    key: "style", eyebrow: "PENSEMOS EN CÓMO SE VERÁ", title: "¿Qué tipo de acabado te gusta más?",
    choices: [
      { value: "minimal", label: "Limpio y discreto", detail: "Líneas simples y poco volumen" },
      { value: "textile", label: "Suave, como una cortina", detail: "Tela, caída y una sensación más cálida" },
      { value: "decorative", label: "Con más presencia", detail: "Quiero que también vista el espacio" },
      { value: "technical", label: "Lo más práctico", detail: "Me importa más que funcione y sea fácil de cuidar" },
    ],
  },
  budget: {
    key: "budget", eyebrow: "PARA RECOMENDARTE CON LOS PIES EN LA TIERRA", title: "¿Cómo quieres manejar el presupuesto?",
    choices: [
      { value: "practical", label: "Quiero cuidar el presupuesto", detail: "Resolver bien lo esencial" },
      { value: "balanced", label: "Busco un buen punto medio", detail: "Equilibrar diseño, uso y durabilidad" },
      { value: "premium", label: "Puedo invertir más por el acabado", detail: "Quiero más opciones y una presencia especial" },
      { value: "unknown", label: "Prefiero comparar primero", detail: "Muéstrame opciones antes de decidir" },
    ],
  },
  control: {
    key: "control", eyebrow: "EL USO DE TODOS LOS DÍAS", title: "¿Cómo te gustaría manejarla?",
    choices: [
      { value: "manual", label: "Con la mano, sin complicarme", detail: "Una opción sencilla y directa" },
      { value: "motorized", label: "Con control o desde el celular", detail: "Quiero comodidad y automatización" },
      { value: "compare", label: "Quiero ver las dos opciones", detail: "Comparar manual y motorizada" },
      { value: "unknown", label: "No lo he pensado", detail: "Hommy priorizará el sistema adecuado" },
    ],
  },
};

export function getRecommenderFlow(answers) {
  const keys = ["space", "opening"];
  if (answers.opening === "sliding") keys.push("passage");
  keys.push("size", "need");
  if (answers.need === "privacy") keys.push("privacyMode");
  keys.push("style", "budget", "control");
  return keys.map((key) => recommenderQuestions[key]);
}

export const emptyRecommenderAnswers = () => Object.fromEntries(Object.keys(recommenderQuestions).map((key) => [key, ""]));

export const productProfiles = {
  "sheer-elegance": { motion: "vertical", special: [], space: ["living", "bedroom", "work"], size: ["compact", "medium"], need: ["soft-light", "privacy", "view", "darkness"], privacyMode: ["light", "flexible", "opaque"], style: ["minimal", "decorative"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  vertesse: { motion: "lateral", special: [], space: ["living", "bedroom", "door"], size: ["medium", "large", "floor"], need: ["soft-light", "privacy", "view"], privacyMode: ["light", "flexible"], style: ["textile", "decorative"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  "enrollable-screen": { motion: "vertical", special: [], space: ["living", "work"], size: ["compact", "medium", "large", "floor"], need: ["heat", "view", "soft-light"], privacyMode: ["light"], style: ["minimal", "technical"], budget: ["practical", "balanced", "premium"], control: ["manual", "motorized"] },
  "enrollable-blackout": { motion: "vertical", special: [], space: ["bedroom", "living", "work"], size: ["compact", "medium", "large"], need: ["darkness", "privacy", "heat"], privacyMode: ["opaque"], style: ["minimal", "technical"], budget: ["practical", "balanced", "premium"], control: ["manual", "motorized"] },
  "onda-serena": { motion: "lateral", special: ["curve"], space: ["living", "bedroom", "door"], size: ["medium", "large", "floor"], need: ["soft-light", "privacy", "darkness"], privacyMode: ["light", "flexible", "opaque"], style: ["textile", "decorative"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  "panel-japones": { motion: "lateral", special: [], space: ["living", "bedroom", "door"], size: ["medium", "large", "floor"], need: ["privacy", "darkness", "soft-light", "heat"], privacyMode: ["light", "flexible", "opaque"], style: ["minimal", "decorative"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  honeycell: { motion: "vertical", special: [], space: ["bedroom", "work", "living"], size: ["compact", "medium"], need: ["heat", "darkness", "privacy", "soft-light"], privacyMode: ["light", "flexible", "opaque"], style: ["minimal", "technical"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  romana: { motion: "vertical", special: [], space: ["living", "bedroom"], size: ["compact", "medium"], need: ["soft-light", "darkness", "privacy"], privacyMode: ["light", "opaque"], style: ["textile", "decorative"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  vertical: { motion: "lateral", special: ["inclined"], space: ["living", "work", "door"], size: ["medium", "large", "floor"], need: ["soft-light", "privacy", "darkness", "view", "heat"], privacyMode: ["light", "flexible", "opaque"], style: ["technical", "minimal"], budget: ["practical", "balanced"], control: ["manual", "motorized"] },
  viewtex: { motion: "vertical", special: [], space: ["wet", "work", "living"], size: ["compact", "medium", "large"], need: ["easy-clean", "soft-light", "privacy", "heat"], privacyMode: ["light", "flexible"], style: ["technical", "minimal"], budget: ["balanced", "premium"], control: ["manual", "motorized"] },
  "classic-50": { motion: "vertical", special: [], space: ["wet", "work", "living"], size: ["compact", "medium"], need: ["easy-clean", "soft-light", "privacy"], privacyMode: ["light", "flexible"], style: ["technical", "minimal"], budget: ["practical", "balanced"], control: ["manual", "motorized"] },
  "mini-micro": { motion: "vertical", special: [], space: ["wet", "work", "bedroom"], size: ["compact", "medium"], need: ["easy-clean", "privacy", "soft-light"], privacyMode: ["light", "flexible"], style: ["technical", "minimal"], budget: ["practical", "balanced"], control: ["manual"] },
};

const recommendationWeights = { space: 2, size: 3, need: 7, privacyMode: 4, style: 2, budget: 3, control: 2 };
export const answerLabels = Object.fromEntries(Object.values(recommenderQuestions).flatMap((question) => question.choices.map((choice) => [`${question.key}:${choice.value}`, choice.label])));
const manualControls = {
  "sheer-elegance": "Cadena o sistema PULL", vertesse: "Bastón, cordel o cadena", "enrollable-screen": "Cadena",
  "enrollable-blackout": "Cadena", "onda-serena": "Accionamiento manual", "panel-japones": "Bastón o cordel",
  honeycell: "PULL, Omnirise o TwinPull", romana: "Omnirise, cadena o cordel", vertical: "Bastón o cordel",
  viewtex: "Unimando o cordeles", "classic-50": "Manual o sistema PULL", "mini-micro": "Unimando o cordeles",
};

function isMechanicalCompatible(profile, answers) {
  if (answers.opening === "sliding" && answers.passage === "yes" && profile.motion !== "lateral") return false;
  if (answers.opening === "curve" && !profile.special.includes("curve")) return false;
  if (answers.opening === "inclined" && !profile.special.includes("inclined")) return false;
  return true;
}

function meetsMainPreference(profile, answers) {
  if (answers.space === "wet" && !profile.space.includes("wet")) return false;
  if (["darkness", "view", "easy-clean"].includes(answers.need) && !profile.need.includes(answers.need)) return false;
  if (answers.need === "privacy" && answers.privacyMode && !profile.privacyMode.includes(answers.privacyMode)) return false;
  if (answers.control === "motorized" && !profile.control.includes("motorized")) return false;
  return true;
}

export function scoreRecommendations(answers) {
  const mechanicallyCompatible = products.filter((product) => isMechanicalCompatible(productProfiles[product.id], answers));
  const preferred = mechanicallyCompatible.filter((product) => meetsMainPreference(productProfiles[product.id], answers));
  const pool = preferred.length ? preferred : mechanicallyCompatible;
  return pool.map((product) => {
    const profile = productProfiles[product.id];
    const score = Object.entries(recommendationWeights).reduce((total, [key, weight]) => {
      const value = answers[key];
      if (!value || value === "unknown") return total;
      return total + (profile[key]?.includes(value) ? weight : -(weight * 0.65));
    }, 0);
    return { product, profile, score, preferenceFit: preferred.length > 0 };
  }).sort((a, b) => b.score - a.score);
}

export function suggestedControl(product, answers) {
  const supported = productProfiles[product.id].control;
  if (answers.control === "motorized" && supported.includes("motorized")) return "Motorizada, según medidas y configuración";
  if (answers.control === "compare" && supported.includes("motorized")) return `${manualControls[product.id]} o motorizada`;
  return manualControls[product.id];
}

export function movementSummary(match, answers) {
  if (match.profile.motion === "lateral" && answers.passage === "yes") return "Se recoge hacia un lado para dejar libre el paso";
  if (match.profile.motion === "lateral") return "Se abre y se recoge hacia los lados";
  if (answers.opening === "sliding") return "Sube por delante del marco; la hoja puede correr detrás";
  return "Sube para despejar la ventana";
}

export function recommendationReasons(match, answers) {
  const reasons = [];
  if (answers.opening === "sliding" && answers.passage === "yes") reasons.push("Su recogida lateral acompaña la apertura y evita levantar toda la cortina para pasar.");
  else if (answers.opening === "sliding") reasons.push("Como no es una puerta de paso, puede instalarse por delante y dejar que las hojas corran detrás.");
  if (answers.need === "privacy" && answers.privacyMode === "light") reasons.push("Da privacidad sin convertir el espacio en un cuarto oscuro.");
  else if (answers.need === "privacy" && answers.privacyMode === "flexible") reasons.push("Permite alternar entre vista, luz y privacidad.");
  else if (answers.need === "privacy" && answers.privacyMode === "opaque") reasons.push("Admite una configuración que cierra mejor la vista hacia el interior.");
  else if (answers.need === "darkness") reasons.push("Admite tejido Blackout; la oscuridad final también depende del tejido y de cómo se instale.");
  else if (answers.need && match.profile.need.includes(answers.need)) reasons.push(`Responde a lo que más te incomoda: ${answerLabels[`need:${answers.need}`].toLowerCase()}.`);
  else if (answers.need) reasons.push("No existe una opción que cumpla todo a la vez; Hommy priorizó que la cortina no estorbe el uso de la ventana.");
  if (answers.size && answers.size !== "unknown" && match.profile.size.includes(answers.size)) reasons.push(`El tamaño que elegiste —${answerLabels[`size:${answers.size}`].toLowerCase()}— está dentro de su uso recomendado.`);
  if (answers.budget && answers.budget !== "unknown" && match.profile.budget.includes(answers.budget)) reasons.push(`Encaja con tu forma de manejar el presupuesto: ${answerLabels[`budget:${answers.budget}`].toLowerCase()}.`);
  return reasons.slice(0, 3);
}
