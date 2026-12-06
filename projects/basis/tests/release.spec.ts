import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routeCases } from "./routes";

test("static navigation and media remain usable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.goto("/projects/?site=water");
    await expect(page.getByRole("link", { name: /Дом у опушки/ })).toHaveCount(
      1,
    );
    await expect(
      page.getByRole("link", { name: "Разделы сайта" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Меню" })).toBeHidden();
    await expect(page.getByRole("group", { name: "Окружение" })).toBeHidden();

    await page.goto("/faq/");
    await page.locator("summary").first().click();
    await expect(page.locator("details").first()).toHaveAttribute("open", "");

    await page.goto("/approach/");
    await expect(
      page.getByRole("button", { name: "Визуализация" }),
    ).toBeHidden();
    await expect(
      page.getByRole("link", { name: "Открыть визуализацию" }),
    ).toBeVisible();

    await page.goto("/calculator/");
    await expect(
      page.getByText(/Для пересчёта включите JavaScript/),
    ).toBeVisible();
    await expect(page.locator("output")).toHaveText(/20,6–27,9/);

    await page.goto("/contacts/");
    await expect(
      page.getByText(/Для демонстрационной заявки включите JavaScript/),
    ).toBeVisible();
    await expect(page.getByLabel("Электронная почта")).toBeHidden();
  } finally {
    await page.close();
  }
});

test("normal and reduced motion preserve comparison geometry after repeated clicks", async ({
  page,
}) => {
  await page.goto("/approach/");
  const render = page.getByRole("button", { name: "Визуализация" });
  const scheme = page.getByRole("button", { name: "Чертёж" });
  const surface = page.locator(".comparison-images");
  const frame = page.locator(".comparison-render");
  const dimensions = await surface.boundingBox();
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    const durations = await frame.evaluate((element) =>
      getComputedStyle(element)
        .transitionDuration.split(",")
        .map((part) => parseFloat(part)),
    );
    expect(durations.some((value) => value > 0)).toBe(
      reducedMotion === "no-preference",
    );
    await render.click();
    await scheme.click();
    await render.click();
    await expect(render).toHaveAttribute("aria-pressed", "true");
    await expect(frame).toHaveAttribute("aria-hidden", "false");
    expect(await surface.boundingBox()).toEqual(dimensions);
  }
});

test("gallery recovers after a failed frame request", async ({ page }) => {
  const source = /\/media\/edge-exterior-\d+\.(avif|webp)$/;
  await page.route(source, (route) => route.abort());
  await page.goto("/projects/edge/");
  await page.getByRole("link", { name: "Открыть галерею" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Кадр временно недоступен.")).toBeVisible();
  await page.unroute(source);
  await dialog.getByRole("button", { name: "Повторить" }).click();
  const image = dialog.locator("img");
  await expect(image).toBeVisible();
  await image.evaluate((img) => {
    if (!(img instanceof HTMLImageElement))
      throw new Error("Expected a gallery image.");
    return img.decode();
  });
  await expect(dialog.getByRole("button", { name: "Вперёд" })).toBeFocused();
});

test("indexing and security headers match the selected release mode", async ({
  request,
}) => {
  const indexable = process.env.BASIS_INDEXABLE === "true";
  const home = await request.get("/");
  const headers = home.headers();
  expect(headers["content-security-policy"]).toContain("form-action 'none'");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  if (indexable) expect(headers["x-robots-tag"]).toBeUndefined();
  else expect(headers["x-robots-tag"]).toMatch(/noindex/);
  const css = (await home.text()).match(/href="(\/_astro\/[^"]+\.css)"/)?.[1];
  expect(css).toBeTruthy();
  if (css)
    expect((await request.get(css)).headers()["cache-control"]).toContain(
      "immutable",
    );
  const sitemap = await (await request.get("/sitemap.xml")).text();
  if (process.env.BASIS_SITE_URL) {
    expect(sitemap.match(/<loc>/g)).toHaveLength(routeCases.length - 1);
    expect(sitemap).toContain(
      new URL("/projects/water/", process.env.BASIS_SITE_URL).href,
    );
  }
});

test("all routes pass the automated WCAG 2.2 AA screen", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  for (const [name, path] of routeCases) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map(({ id, nodes }) => [
        id,
        nodes.map(({ target }) => target),
      ]),
      name,
    ).toEqual([]);
  }
});

test("iPhone 11 profile loads all pages at 414 px", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "webkit");
  await mkdir("artifacts/screenshots", { recursive: true });
  for (const [name, path] of routeCases) {
    await page.goto(path);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>("main img")].map(
          (image) => {
            image.loading = "eager";
            return image.decode();
          },
        ),
      );
    });
    const dimensions = await page.evaluate(() => [
      document.documentElement.clientWidth,
      document.documentElement.scrollWidth,
    ]);
    expect(dimensions, path).toEqual([414, 414]);
    await page.screenshot({
      path: `artifacts/screenshots/webkit-414-${name}.png`,
      fullPage: true,
    });
  }
});

test("catalogue rejects unknown URL filters and includes both middle-band boundaries", async ({
  page,
}) => {
  await page.goto("/projects/?site=invalid&area=constructor&floors=19");
  const count = page.locator("[data-results]");
  await expect(count).toHaveText("8 проектов");
  await page.locator("[data-project]").evaluateAll((cards) => {
    for (const [i, card] of cards.entries()) {
      card.setAttribute("data-site", i < 3 ? "forest" : "garden");
      if (i < 3) card.setAttribute("data-area", ["229", "230", "260"][i]);
    }
  });
  await page.getByRole("radio", { name: "У леса" }).check();
  const area = page.getByLabel("Площадь");
  await area.selectOption("230-260");
  await expect(count).toHaveText("2 проекта");
  await area.selectOption("under-230");
  await expect(count).toHaveText("1 проект");
  await page
    .locator('[data-project][data-area="229"]')
    .evaluate((card) => card.setAttribute("data-area", "261"));
  await area.selectOption("over-260");
  await expect(count).toHaveText("1 проект");
  await expect(page.locator('[data-project][data-area="261"]')).toBeVisible();
});
