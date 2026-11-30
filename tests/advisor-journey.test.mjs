import assert from "node:assert/strict";
import test from "node:test";
import { advisorAnswerSummary, advisorSpace, advisorWhatsAppUrl, buildAdvisorMessage, normalizeAdvisorRequest, sanitizeAnswers, validateAdvisorContact } from "../src/advisor/request.js";
import { getRecommenderFlow, scoreRecommendations } from "../src/recommender/model.js";

const bedroom = { space: "bedroom", opening: "fixed", size: "medium", need: "darkness", style: "minimal", budget: "balanced", control: "manual" };
const contact = { name: "  Ana   Pérez  ", phone: "300 123 4567", space: "Habitación" };

test("the Habitación journey preserves product, space and every relevant preference through WhatsApp", () => {
  const product = scoreRecommendations(bedroom)[0].product;
  const request = normalizeAdvisorRequest({ kind: "product", productId: product.id }, bedroom);
  assert.equal(advisorSpace(request.answers), "Habitación");
  assert.equal(request.label, product.name);
  const message = new URL(advisorWhatsAppUrl(request, contact, request.answers)).searchParams.get("text");
  assert.match(message, /Nombre: Ana Pérez/);
  assert.match(message, /Mi WhatsApp: \+573001234567/);
  assert.match(message, /Espacio: Habitación/);
  assert.doesNotMatch(message, /Espacio: Sala/);
  for (const { label, value } of advisorAnswerSummary(bedroom)) assert.ok(message.includes(`${label}: ${value}`));
});

test("a quotation opened before using Hommy does not invent a room or preferences", () => {
  const request = normalizeAdvisorRequest("Cotizar proyecto");
  assert.equal(advisorSpace(request.answers), "");
  assert.equal(validateAdvisorContact({ ...contact, space: "" }).errors.space.length > 0, true);
  assert.doesNotMatch(buildAdvisorMessage(request, contact), /Preferencias que revisé/);
});

test("wallpaper has its own request and never carries unrelated blind answers", () => {
  const request = normalizeAdvisorRequest({ kind: "wallpaper" }, bedroom);
  assert.deepEqual(request.answers, {});
  const message = buildAdvisorMessage(request, contact, bedroom);
  assert.match(message, /asesoría para elegir papel de colgadura/);
  assert.match(message, /Interés: Papel de colgadura/);
  assert.doesNotMatch(message, /persianas|Hommy|Accionamiento/);
});

test("a visit requests coordination instead of asserting an appointment was booked", () => {
  const request = normalizeAdvisorRequest("Agendar visita sin costo", bedroom);
  assert.equal(request.kind, "visit");
  assert.match(buildAdvisorMessage(request, contact, bedroom), /coordinar el día y la hora/);
  assert.doesNotMatch(buildAdvisorMessage(request, contact, bedroom), /confirmada|reservada/);
});

test("whitespace-only names, letters in phones and an empty room stop the handoff", () => {
  const result = validateAdvisorContact({ name: "   ", phone: "abc", space: "" });
  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors), ["name", "phone", "space"]);
  assert.equal(validateAdvisorContact({ ...contact, name: "12345" }).valid, false);
  assert.equal(validateAdvisorContact({ ...contact, phone: "300abc1234567" }).valid, false);
  assert.equal(validateAdvisorContact({ ...contact, phone: "123" }).valid, false);
});

test("reasonable Colombian and international telephone formatting survives normalization", () => {
  for (const phone of ["300 123 4567", "+57 (300) 123-4567", "+1 212 555 0123", "+34 612 345 678"]) {
    const result = validateAdvisorContact({ ...contact, phone });
    assert.equal(result.valid, true, phone);
    assert.ok(result.values.phone.replace(/\D/g, "").length >= 10);
  }
  assert.equal(validateAdvisorContact({ ...contact, phone: "1234567890123456" }).valid, false);
});

test("editing answers removes hidden branch values from the advisor summary", () => {
  const values = sanitizeAnswers({ ...bedroom, opening: "fixed", passage: "yes", need: "darkness", privacyMode: "opaque", injected: "unused" });
  assert.equal(values.passage, undefined);
  assert.equal(values.privacyMode, undefined);
  assert.equal(values.injected, undefined);
  assert.ok(!getRecommenderFlow(values).some((item) => ["passage", "privacyMode"].includes(item.key)));
  const revised = { ...values, opening: "sliding", passage: "yes", need: "privacy", privacyMode: "flexible" };
  const summary = advisorAnswerSummary(revised);
  assert.ok(summary.some((item) => item.key === "passage"));
  assert.ok(summary.some((item) => item.key === "privacyMode"));
});

test("curved and inclined windows retain mechanical compatibility even without alternatives", () => {
  assert.deepEqual(scoreRecommendations({ ...bedroom, opening: "curve" }).map((match) => match.product.id), ["onda-serena"]);
  assert.deepEqual(scoreRecommendations({ ...bedroom, opening: "inclined" }).map((match) => match.product.id), ["vertical"]);
});

test("a wet-room suggestion outside the documented room profile does not claim full preference fit", () => {
  const result = scoreRecommendations({ ...bedroom, space: "wet", size: "compact", style: "textile", budget: "premium" });
  for (const match of result.filter((item) => !item.profile.space.includes("wet"))) assert.equal(match.preferenceFit, false);
  const easyClean = scoreRecommendations({ ...bedroom, space: "wet", need: "easy-clean" });
  assert.ok(easyClean[0].profile.space.includes("wet"));
});
