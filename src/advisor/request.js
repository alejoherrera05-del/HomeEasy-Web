import { products } from "../data/products.js";
import { getRecommenderFlow, recommenderQuestions } from "../recommender/model.js";

export const ADVISOR_SPACES = ["Sala o comedor", "Sala", "Comedor", "Habitación", "Oficina o estudio", "Cocina o baño", "Balcón o terraza", "Otro"];
const spaceNames = { living: "Sala o comedor", bedroom: "Habitación", work: "Oficina o estudio", wet: "Cocina o baño", door: "Balcón o terraza" };
export const ANSWER_FIELD_LABELS = {
  opening: "Apertura de la ventana", passage: "Paso de personas", size: "Tamaño aproximado",
  need: "Lo que quieres resolver", privacyMode: "Privacidad", style: "Acabado", budget: "Presupuesto", control: "Accionamiento",
};

export function sanitizeAnswers(answers = {}) {
  const result = {};
  for (const [key, question] of Object.entries(recommenderQuestions)) {
    if (question.choices.some((choice) => choice.value === answers[key])) result[key] = answers[key];
  }
  if (result.opening !== "sliding") delete result.passage;
  if (result.need !== "privacy") delete result.privacyMode;
  return result;
}

export function normalizeAdvisorRequest(context, answers = {}) {
  const supplied = typeof context === "object" && context ? context : {};
  const text = typeof context === "string" ? context : supplied.label || "";
  const product = products.find((item) => item.id === supplied.productId || text === `Cotización: ${item.name}`);
  const kind = supplied.kind || (/visita/i.test(text) ? "visit" : /papel/i.test(text) ? "wallpaper" : product ? "product" : "project");
  return {
    kind,
    productId: product?.id || null,
    label: product ? product.name : kind === "wallpaper" ? "Papel de colgadura" : kind === "visit" ? "Visita sin costo en Popayán" : "Persianas a la medida",
    answers: kind === "wallpaper" ? {} : sanitizeAnswers(answers),
  };
}

export function advisorSpace(answers) {
  return spaceNames[answers?.space] || "";
}

export function normalizeContact(values) {
  const name = String(values.name || "").trim().replace(/\s+/g, " ");
  const rawPhone = String(values.phone || "").trim();
  const digits = rawPhone.replace(/\D/g, "");
  const phone = /^3\d{9}$/.test(digits) ? `+57${digits}` : `${rawPhone.startsWith("+") ? "+" : ""}${digits}`;
  return { name, phone, space: String(values.space || "").trim(), rawPhone, digits };
}

export function validateAdvisorContact(values) {
  const normalized = normalizeContact(values);
  const errors = {};
  if (normalized.name.length < 2 || normalized.name.length > 80 || !/\p{L}/u.test(normalized.name)) {
    errors.name = "Escribe tu nombre para que podamos dirigirnos a ti.";
  }
  if (!/^\+?[\d\s().-]+$/.test(normalized.rawPhone) || normalized.digits.length < 10 || normalized.digits.length > 15) {
    errors.phone = "Escribe un número de 10 a 15 dígitos. Puedes incluir el indicativo del país.";
  }
  if (!ADVISOR_SPACES.includes(normalized.space)) errors.space = "Elige el espacio para el que necesitas asesoría.";
  return { valid: Object.keys(errors).length === 0, errors, values: normalized };
}

export function advisorAnswerSummary(answers = {}) {
  const clean = sanitizeAnswers(answers);
  return getRecommenderFlow(clean).filter((question) => question.key !== "space" && clean[question.key]).map((question) => ({
    key: question.key,
    label: ANSWER_FIELD_LABELS[question.key],
    value: question.choices.find((choice) => choice.value === clean[question.key]).label,
  }));
}

export function buildAdvisorMessage(request, values, answers = {}) {
  const { name, phone, space } = normalizeContact(values);
  const introduction = request.kind === "visit"
    ? "Hola HomeEasy, quiero solicitar una visita sin costo."
    : request.kind === "wallpaper"
      ? "Hola HomeEasy, quiero asesoría para elegir papel de colgadura."
      : "Hola HomeEasy, quiero cotizar persianas para mi espacio.";
  const preferences = request.kind === "wallpaper" ? [] : advisorAnswerSummary(answers);
  return [
    introduction, "", `Nombre: ${name}`, `Mi WhatsApp: ${phone}`, `Espacio: ${space}`, `Interés: ${request.label}`,
    ...(preferences.length ? ["", "Preferencias que revisé con Hommy:", ...preferences.map((item) => `${item.label}: ${item.value}`)] : []),
    "", request.kind === "visit" ? "Quisiera coordinar el día y la hora de la visita." : request.kind === "wallpaper"
      ? "Quisiera revisar diseños y cotizar el papel para este espacio." : "Quisiera confirmar las opciones, las medidas y la cotización con un asesor.",
  ].join("\n");
}

export function advisorWhatsAppUrl(request, values, answers) {
  return `https://wa.me/573334319374?text=${encodeURIComponent(buildAdvisorMessage(request, values, answers))}`;
}
