import { test, expect } from "@playwright/test";

const origin = "https://homeeasy.com.co";
const productIds = [
  "sheer-elegance", "vertesse", "enrollable-screen", "enrollable-blackout",
  "onda-serena", "panel-japones", "honeycell", "romana", "vertical",
  "viewtex", "classic-50", "mini-micro",
];

async function openProductPicker(page) {
  await page.getByRole("button", { name: "Cambiar sistema", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Elige un sistema", exact: true });
  await expect(picker).toBeVisible();
  return picker;
}

async function chooseProduct(page, name) {
  const picker = await openProductPicker(page);
  await picker.getByRole("link", { name: new RegExp(name) }).click();
  await expect(picker).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Cambiar sistema", exact: true })).toBeFocused();
}

async function expectProductMetadata(page, id, name) {
  const canonical = `${origin}/productos/${id}/`;
  await expect(page).toHaveURL(new RegExp(`/productos/${id}/$`));
  await expect(page).toHaveTitle(`${name} en Popayán | HomeEasy`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
  const products = schema["@graph"].filter((node) => node["@type"] === "Product");
  expect(products).toHaveLength(1);
  expect(products[0]).toMatchObject({ name, url: canonical });
}

async function fillContact(dialog, space) {
  // Synthetic test identity. Requests to WhatsApp are intercepted below.
  await dialog.getByLabel("Nombre", { exact: true }).fill("Prueba de recorrido");
  await dialog.getByLabel("Tu WhatsApp", { exact: true }).fill("300 000 0000");
  if (space) await dialog.getByLabel("Espacio", { exact: true }).selectOption({ label: space });
}

async function captureWhatsApp(page, action) {
  // Never contact WhatsApp, open the app or send a real message from CI.
  await page.route("https://wa.me/**", (route) => route.fulfill({
    status: 200,
    contentType: "text/html; charset=utf-8",
    body: "<!doctype html><html lang=es><title>Solicitud interceptada</title><p>Prueba local</p></html>",
  }));
  const requestPromise = page.waitForRequest((request) => new URL(request.url()).hostname === "wa.me");
  await action();
  const request = await requestPromise;
  const url = new URL(request.url());
  expect(url.pathname).toBe("/573334319374");
  return url.searchParams.get("text");
}

test("home navigation is named, usable and preserves the home metadata", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/^HomeEasy.*Popayán/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/`);
  await expect(page.getByRole("banner").getByRole("link", { name: "HomeEasy, inicio", exact: true })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Navegación principal" });
  const toggle = page.getByRole("button", { name: /^(?:Abrir|Cerrar) menú$/ });
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(navigation.getByRole("link", { name: "Persianas", exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await navigation.getByRole("button", { name: "Cotizar proyecto", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Solicita tu cotización.", exact: true });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
  }
  await navigation.getByRole("link", { name: "Persianas", exact: true }).click();
  await expect(page).toHaveURL(/#productos$/);
  await expect(page.getByRole("heading", { name: "Persianas para tu espacio.", exact: true })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/`);
  expect(errors).toEqual([]);
});

test("quotation fits a short viewport, retains keyboard focus and explains invalid fields", async ({ page }) => {
  await page.setViewportSize({ width: 681, height: 468 });
  await page.goto("/productos/vertesse/");
  const trigger = page.getByRole("button", { name: "Cotizar Sheer Vertesse", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Solicita tu cotización.", exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Solicita tu cotización.", exact: true })).toBeFocused();
  const bounds = await dialog.boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(469);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(682);

  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  for (let step = 0; step < 12; step += 1) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await dialog.getByLabel("Nombre", { exact: true }).fill("   ");
  await dialog.getByLabel("Tu WhatsApp", { exact: true }).fill("abc");
  await dialog.getByRole("button", { name: "Continuar con un asesor", exact: true }).click();
  await expect(dialog.getByRole("alert")).toHaveCount(3);
  for (const field of ["Nombre", "Tu WhatsApp", "Espacio"]) {
    await expect(dialog.getByLabel(field, { exact: true })).toHaveAttribute("aria-invalid", "true");
  }
  await expect(dialog.getByLabel("Nombre", { exact: true })).toBeFocused();
  await expect(page).toHaveURL(/\/productos\/vertesse\/$/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("going back in Hommy focuses the previous question and retains its answer", async ({ page }) => {
  await page.goto("/#recomendador");
  const quiz = page.locator("#recomendador");
  await quiz.getByRole("button", { name: /^Habitación/ }).click();
  await expect(quiz.locator('[data-question="opening"] h3')).toBeFocused();
  await quiz.getByRole("button", { name: "Anterior", exact: true }).click();
  await expect(quiz.locator('[data-question="space"] h3')).toBeFocused();
  await expect(quiz.getByRole("button", { name: /^Habitación/ })).toHaveAttribute("aria-pressed", "true");
});

test("Hommy keeps the selected room and editable preferences through quotation", async ({ page }) => {
  await page.goto("/#recomendador");
  const quiz = page.locator("#recomendador");
  for (const answer of [
    /^Habitación/, /^No se abre/, /^De tamaño normal/, /^No logro oscurecer/,
    /^Limpio y discreto/, /^Busco un buen punto medio/, /^Con la mano, sin complicarme/,
  ]) await quiz.getByRole("button", { name: answer }).click();
  const result = quiz.locator(".recommendation-result");
  await expect(result).toBeFocused();
  const productName = (await result.getByRole("heading", { level: 3 }).textContent()).trim();
  await result.getByRole("button", { name: `Conocer ${productName}`, exact: true }).click();
  await expect(page.getByRole("article", { name: productName, exact: true })).toBeFocused();
  await page.getByRole("button", { name: `Cotizar ${productName}`, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Solicita tu cotización.", exact: true });
  await expect(dialog.getByLabel("Espacio", { exact: true })).toHaveValue("Habitación");
  await dialog.getByText("Revisar respuestas de Hommy", { exact: true }).click();
  await expect(dialog.getByLabel("Apertura de la ventana", { exact: true })).toHaveValue("fixed");
  await expect(dialog.getByLabel("Lo que quieres resolver", { exact: true })).toHaveValue("darkness");
  await dialog.getByLabel("Presupuesto", { exact: true }).selectOption("practical");
  await fillContact(dialog);
  const message = await captureWhatsApp(page, () => dialog.getByRole("button", { name: "Continuar con un asesor", exact: true }).click());
  expect(message).toContain("Espacio: Habitación");
  expect(message).not.toContain("Espacio: Sala");
  expect(message).toContain(`Interés: ${productName}`);
  expect(message).toContain("Lo que quieres resolver: No logro oscurecer");
  expect(message).toContain("Presupuesto: Quiero cuidar el presupuesto");
  expect(message).toContain("Mi WhatsApp: +573000000000");
});

test("catalogue selections, filters and direct refresh agree with public product metadata", async ({ page }) => {
  await page.goto("/?producto=sheer-elegance");
  await expectProductMetadata(page, "sheer-elegance", "Sheer Elegance");
  const links = page.locator(".catalog-product");
  await expect(links).toHaveCount(12);
  expect(await links.evaluateAll((elements) => elements.map((element) => element.getAttribute("href"))))
    .toEqual(productIds.map((id) => `/productos/${id}/`));
  await chooseProduct(page, "Vertesse");
  await expectProductMetadata(page, "vertesse", "Sheer Vertesse");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `${origin}/assets/og-products/vertesse.jpg`);
  await page.reload();
  await expect(page.locator(".product-detail-head h3")).toHaveText("Sheer Vertesse");
  await expectProductMetadata(page, "vertesse", "Sheer Vertesse");

  const picker = await openProductPicker(page);
  const filters = picker.getByRole("group", { name: "Filtrar productos por necesidad" });
  await filters.getByRole("button", { name: "Oscurecer", exact: true }).click();
  await expect(filters.getByRole("button", { name: "Oscurecer", exact: true })).toHaveAttribute("aria-pressed", "true");
  const filteredHrefs = await links.evaluateAll((elements) => elements.map((element) => element.getAttribute("href")));
  expect(filteredHrefs).toContain("/productos/enrollable-blackout/");
  expect(filteredHrefs).not.toContain("/productos/enrollable-screen/");
  await picker.getByRole("link", { name: /Enrollable Blackout/ }).click();
  await expect(picker).not.toBeVisible();
  await expectProductMetadata(page, "enrollable-blackout", "Enrollable Blackout");
  await openProductPicker(page);
  await filters.getByRole("button", { name: "Todos", exact: true }).click();
  await expect(links).toHaveCount(12);
  await picker.getByRole("button", { name: "Cerrar selector de sistemas" }).click();
  const width = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }));
  expect(width.content).toBeLessThanOrEqual(width.viewport + 1);

  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Abrir menú", exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name: "Persianas", exact: true }).click();
  await chooseProduct(page, "Vertesse");
  await expectProductMetadata(page, "vertesse", "Sheer Vertesse");
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle(/^HomeEasy.*Popayán/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}/`);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
  const homeSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
  expect(homeSchema["@graph"].filter((node) => node["@type"] === "Product")).toHaveLength(0);
  await page.goForward();
  await expectProductMetadata(page, "vertesse", "Sheer Vertesse");
});

test("sharing exposes a selectable canonical link when native sharing and copying fail", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: async () => { throw new Error("Test: sharing unavailable"); } });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new Error("Test: clipboard denied"); } } });
    document.execCommand = () => false;
  });
  await page.goto("/productos/onda-serena/");
  await page.getByRole("button", { name: "Compartir este producto", exact: true }).click();
  const link = page.getByRole("textbox", { name: "Enlace de Onda Serena", exact: true });
  await expect(link).toBeVisible();
  await expect(link).toHaveValue(`${origin}/productos/onda-serena/`);
  await expect(link).toHaveAttribute("readonly", "");
  await link.focus();
  expect(await link.evaluate((element) => element.selectionEnd - element.selectionStart)).toBe((await link.inputValue()).length);
  await expect(page.getByRole("link", { name: "Abrir enlace del producto", exact: true }))
    .toHaveAttribute("href", `${origin}/productos/onda-serena/`);
});

for (const scenario of [
  {
    name: "wallpaper consultation", section: "#papel-tapiz", trigger: "Pedir asesoría para elegir el papel",
    title: "Elige tu papel de colgadura.", intent: "quiero asesoría para elegir papel de colgadura.", context: "Papel de colgadura",
  },
  {
    name: "visit request", section: "#contacto", trigger: "Solicitar visita sin costo",
    title: "Solicita tu visita sin costo.", intent: "quiero solicitar una visita sin costo.", context: "Visita sin costo en Popayán",
  },
]) test(`${scenario.name} prepares the correct service request`, async ({ page }) => {
  await page.goto(`/${scenario.section}`);
  await page.locator(scenario.section).getByRole("button", { name: scenario.trigger, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: scenario.title, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Espacio", { exact: true })).toHaveValue("");
  await fillContact(dialog, "Sala");
  const message = await captureWhatsApp(page, () => dialog.getByRole("button", { name: "Continuar con un asesor", exact: true }).click());
  expect(message).toContain(scenario.intent);
  expect(message).toContain(`Interés: ${scenario.context}`);
  expect(message).toContain("Espacio: Sala");
  expect(message).not.toContain("Preferencias que revisé con Hommy");
});

test("the built public routes resolve and nonexistent routes keep a real 404", async ({ request }) => {
  const paths = ["/", "/persianas-popayan/", "/papel-de-colgadura-popayan/", ...productIds.map((id) => `/productos/${id}/`)];
  for (const route of paths) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    expect(response.headers()["content-type"], route).toContain("text/html");
    expect(await response.text(), route).toContain(`rel="canonical" href="${origin}${route}"`);
  }
  for (const route of ["/productos/no-existe/", "/una-ruta-inexistente", "/assets/no-existe.webp"]) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(404);
    expect(await response.text(), route).not.toContain('<div id="root">');
  }
});
