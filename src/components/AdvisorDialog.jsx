import { useEffect, useRef, useState } from "react";
import { WhatsappLogo, X } from "@phosphor-icons/react";
import { getRecommenderFlow } from "../recommender/model.js";
import { ADVISOR_SPACES, ANSWER_FIELD_LABELS, advisorSpace, advisorWhatsAppUrl, sanitizeAnswers, validateAdvisorContact } from "../advisor/request.js";
import "./advisor.css";

export function AdvisorDialog({ open, request, onClose }) {
  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const formRef = useRef(null);
  const [values, setValues] = useState({ name: "", phone: "", space: "" });
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open || !request) return;
    setValues((current) => ({ ...current, space: advisorSpace(request.answers) }));
    setAnswers({ ...request.answers });
    setErrors({});
  }, [open, request]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const updateViewport = () => {
      dialog.style.setProperty("--advisor-available-height", `${window.visualViewport?.height || window.innerHeight}px`);
      dialog.style.setProperty("--advisor-offset-top", `${window.visualViewport?.offsetTop || 0}px`);
    };
    updateViewport();
    dialog.showModal();
    const frame = window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);

    const keepFocusInDialog = (event) => {
      if (event.key !== "Tab") return;
      const controls = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, a[href], [tabindex="0"]')]
        .filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      const active = document.activeElement;
      if (!first) { event.preventDefault(); headingRef.current?.focus(); return; }
      if (event.shiftKey && (active === first || !controls.includes(active))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (active === last || !controls.includes(active))) {
        event.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener("keydown", keepFocusInDialog);
    return () => {
      window.cancelAnimationFrame(frame);
      window.visualViewport?.removeEventListener("resize", updateViewport);
      window.visualViewport?.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
      dialog.removeEventListener("keydown", keepFocusInDialog);
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open]);

  const change = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const changeAnswer = (key, value) => setAnswers((current) => sanitizeAnswers({ ...current, [key]: value }));
  const continueOnWhatsApp = (event) => {
    event.preventDefault();
    const result = validateAdvisorContact(values);
    setErrors(result.errors);
    if (!result.valid) {
      formRef.current?.elements.namedItem(Object.keys(result.errors)[0])?.focus();
      return;
    }
    window.dispatchEvent(new CustomEvent("homeeasy:conversion", { detail: { event: "whatsapp_handoff", kind: request.kind, productId: request.productId } }));
    window.location.assign(advisorWhatsAppUrl(request, result.values, answers));
  };

  if (!request) return null;
  const isWallpaper = request.kind === "wallpaper";
  const isVisit = request.kind === "visit";
  const answerFields = getRecommenderFlow(answers).filter((question) => question.key !== "space");
  const hasAnswers = !isWallpaper && Object.keys(answers).length > 0;

  return (
    <dialog ref={dialogRef} className="advisor-dialog" aria-labelledby="advisor-title" aria-describedby="advisor-description"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <div className="advisor-dialog__top"><span>HomeEasy · Popayán</span><button type="button" onClick={onClose} aria-label="Cerrar"><X size={22} /></button></div>
      <div className="advisor-dialog__body">
        <h2 id="advisor-title" ref={headingRef} tabIndex={-1}>{isWallpaper ? "Elige tu papel de colgadura." : isVisit ? "Solicita tu visita sin costo." : "Solicita tu cotización."}</h2>
        <p id="advisor-description">{isWallpaper ? "Cuéntanos en qué espacio lo imaginas. Un asesor te ayudará a revisar diseños y cantidades por WhatsApp." : isVisit ? "Cuéntanos para qué espacio la necesitas. Coordinaremos el día y la hora contigo por WhatsApp." : "Confirma estos datos y continuamos contigo por WhatsApp para revisar medidas y opciones."}</p>
        <p className="advisor-context"><span>{isVisit ? "Servicio" : "Tu consulta"}</span><strong>{request.label}</strong></p>
        <form ref={formRef} onSubmit={continueOnWhatsApp} noValidate>
          <div className="advisor-field"><label htmlFor="advisor-name">Nombre</label><input id="advisor-name" name="name" required maxLength={80} autoComplete="name" placeholder="Tu nombre" value={values.name} onChange={(event) => change("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "advisor-name-error" : undefined} />{errors.name && <p id="advisor-name-error" className="advisor-error" role="alert">{errors.name}</p>}</div>
          <div className="advisor-field"><label htmlFor="advisor-phone">Tu WhatsApp</label><input id="advisor-phone" name="phone" type="tel" inputMode="tel" required maxLength={30} autoComplete="tel" placeholder="300 000 0000" value={values.phone} onChange={(event) => change("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "advisor-phone-error" : "advisor-phone-help"} />{errors.phone ? <p id="advisor-phone-error" className="advisor-error" role="alert">{errors.phone}</p> : <p id="advisor-phone-help" className="advisor-field-help">Si estás fuera de Colombia, incluye el indicativo del país.</p>}</div>
          <div className="advisor-field"><label htmlFor="advisor-space">Espacio</label><select id="advisor-space" name="space" required value={values.space} onChange={(event) => change("space", event.target.value)} aria-invalid={Boolean(errors.space)} aria-describedby={errors.space ? "advisor-space-error" : undefined}><option value="">Elige un espacio</option>{ADVISOR_SPACES.map((space) => <option key={space}>{space}</option>)}</select>{errors.space && <p id="advisor-space-error" className="advisor-error" role="alert">{errors.space}</p>}</div>
          {hasAnswers && <details className="advisor-preferences"><summary>Revisar respuestas de Hommy</summary><p>Incluiremos estas preferencias en tu solicitud. Puedes ajustarlas antes de continuar.</p><div className="advisor-preferences__fields">{answerFields.map((question) => <div className="advisor-field" key={question.key}><label htmlFor={`advisor-answer-${question.key}`}>{ANSWER_FIELD_LABELS[question.key]}</label><select id={`advisor-answer-${question.key}`} value={answers[question.key] || ""} onChange={(event) => changeAnswer(question.key, event.target.value)}><option value="">Por definir con el asesor</option>{question.choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</select></div>)}</div></details>}
          <button className="button advisor-submit" type="submit"><WhatsappLogo size={21} />Continuar con un asesor</button>
        </form>
        <p className="advisor-privacy-note">Estos datos se incluyen únicamente en el mensaje que tú confirmas en WhatsApp. No se guardan en un servidor desde esta web.</p>
      </div>
    </dialog>
  );
}
