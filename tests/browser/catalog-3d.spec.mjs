import { expect, test } from "@playwright/test";

test("the catalog compares the open and closed visualizations and keeps technical details within reach", async ({ page }) => {
  await page.goto("/productos/sheer-elegance/");
  const catalog = page.locator("#productos");
  const visual = catalog.locator(".product-gallery-track");
  const gallery = catalog.getByRole("group", { name: "Vistas de Sheer Elegance" });
  await expect(visual.getByRole("img", { name: /franjas.*alineadas/ })).toBeVisible();
  const closed = gallery.getByRole("button", { name: "Franjas cerradas", exact: true });
  await closed.click();
  await expect(closed).toHaveAttribute("aria-pressed", "true");
  const zoom = visual.getByRole("button", { name: "Ampliar imagen: Franjas cerradas" });
  await zoom.click();
  const photo = catalog.getByRole("dialog", { name: "Imagen de HomeEasy: Franjas cerradas" });
  await expect(photo.getByRole("img", { name: /misma sala/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(photo).not.toBeVisible();
  await expect(zoom).toBeFocused();

  const technical = catalog.getByText("Ficha técnica", { exact: true });
  await technical.scrollIntoViewIfNeeded();
  await technical.click();
  await expect(catalog.getByText("Accionamiento", { exact: true })).toBeVisible();
  await expect(catalog.getByRole("link", { name: "Ampliar muestra Serenade Screen Clark · White" })).toBeVisible();
});

test("the 3D catalog loads only on request and falls back to the product visualization without WebGL", async ({ page }) => {
  const modelRequests = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/assets/catalog3d/")) modelRequests.push(request.url());
  });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl") ? null : getContext.call(this, type, ...args);
    };
  });

  await page.goto("/productos/sheer-elegance/");
  const catalog = page.locator("#productos");
  await expect(catalog.getByRole("heading", { name: "Sheer Elegance", exact: true })).toBeVisible();
  expect(modelRequests).toEqual([]);
  const gallery = catalog.getByRole("group", { name: "Vistas de Sheer Elegance" });
  await gallery.getByRole("button", { name: "Tejido y cabezal" }).click();
  const stage = catalog.locator(".product-gallery-track");
  const before = await stage.boundingBox();
  await catalog.getByRole("button", { name: "Vista siguiente" }).click();
  await expect(gallery.getByRole("button", { name: "Vista 3D", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await stage.boundingBox()).height).toBe(before.height);
  await expect(catalog.getByText("La vista 3D no está disponible.", { exact: false })).toBeVisible();
  const fallback = stage.locator("img.product-model-poster");
  await expect(fallback).toBeVisible();
  await expect.poll(() => fallback.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(catalog.getByRole("button", { name: "Cotizar Sheer Elegance" })).toBeVisible();
  await expect(catalog.locator("canvas")).toHaveCount(0);

  await catalog.getByRole("button", { name: "Vista anterior" }).click();
  await expect(gallery.getByRole("button", { name: "Tejido y cabezal", exact: true })).toHaveAttribute("aria-pressed", "true");
  await stage.focus();
  await page.keyboard.press("End");
  await expect(gallery.getByRole("button", { name: "Vista 3D" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Home");
  await expect(gallery.getByRole("button", { name: "Franjas abiertas" })).toHaveAttribute("aria-pressed", "true");
  expect(modelRequests).toEqual([]);
});

test("a family without a matched model retains its product views and canonical detail route", async ({ page }) => {
  await page.goto("/productos/honeycell/");
  const catalog = page.locator("#productos");
  await expect(catalog.getByRole("heading", { name: "Honeycell", exact: true })).toBeVisible();
  await expect(catalog.getByRole("button", { name: "Vista 3D" })).toHaveCount(0);
  await expect(catalog.locator(".product-gallery-track").getByRole("img")).toBeVisible();
  await catalog.getByRole("button", { name: "Tejido celular", exact: true }).click();
  await expect(catalog.locator(".product-gallery-slide:not([inert]) .product-media-frame > img")).toHaveAttribute("alt", /celdas de tejido Honeycell/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://homeeasy.com.co/productos/honeycell/");
});

test("Vertesse shows the named Regular and Soft profiles and its gallery scrolls directly into 3D", async ({ page }) => {
  await page.goto("/productos/vertesse/");
  const catalog = page.locator("#productos");
  const gallery = catalog.getByRole("group", { name: "Vistas de Sheer Vertesse" });
  const track = catalog.locator(".product-gallery-track");
  const room = track.getByRole("img", { name: /velo de piso a techo y lamas estrechas/ });
  await expect(room).toBeVisible();
  await expect.poll(() => room.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

  await gallery.getByRole("button", { name: "Perfil Regular" }).click();
  await expect(track.getByRole("img", { name: /Regular.*hacia el frente/ })).toBeVisible();
  await catalog.getByRole("button", { name: "Vista siguiente" }).click();
  await expect(track.getByRole("img", { name: /Soft.*ondas alternadas/ })).toBeVisible();
  await expect(catalog.getByText("En Soft, las ondas alternan hacia delante y hacia atrás.")).toBeVisible();

  await track.evaluate((element) => element.scrollBy({ left: element.clientWidth }));
  await expect(gallery.getByRole("button", { name: "Vista 3D" })).toHaveAttribute("aria-pressed", "true");
  await catalog.getByRole("button", { name: "Vista anterior" }).click();
  await expect(gallery.getByRole("button", { name: "Perfil Soft" })).toHaveAttribute("aria-pressed", "true");
});

test("switching product removes the previous gallery, captions and 3D controls", async ({ page }) => {
  await page.goto("/productos/sheer-elegance/");
  const catalog = page.locator("#productos");
  const galleries = catalog.locator(".product-visual");
  const nextProduct = catalog.getByRole("button", { name: "Sistema siguiente" });

  await nextProduct.click();
  await expect(galleries).toHaveCount(1);
  await expect(galleries).toHaveAttribute("aria-label", "Galería de Sheer Vertesse");
  await expect(galleries.locator(".product-gallery-caption strong")).toHaveText("Velo extendido");
  await expect(catalog.getByRole("button", { name: "Franjas abiertas", exact: true })).toHaveCount(0);

  await catalog.getByRole("button", { name: "Sistema anterior" }).click();
  await catalog.getByRole("button", { name: "Vista 3D", exact: true }).click();
  await expect(galleries.locator(".product-gallery-caption strong")).toHaveText("Vista 3D");

  await catalog.getByRole("button", { name: "Cambiar sistema" }).click();
  const picker = catalog.getByRole("dialog", { name: "Elige un sistema" });
  await picker.getByRole("link", { name: /Sheer Vertesse/ }).click();

  await expect(galleries).toHaveCount(1);
  await expect(galleries.locator(".product-gallery-caption strong")).toHaveText("Velo extendido");
  await expect(galleries.locator(".product-gallery-arrows span")).toHaveText("1/5");
  await expect(galleries.locator(".product-gallery-thumbnails")).toHaveCount(1);
  await expect(galleries.locator(".product-model, .product-model-stage, canvas")).toHaveCount(0);
  await expect(catalog.locator(".product-resources")).toHaveCount(1);
});
