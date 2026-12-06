import { test, expect } from "@playwright/test";
import { routeCases } from "./routes";

test("all routes, internal links, metadata and real 404", async ({
  page,
  request,
}) => {
  const indexable = process.env.BASIS_INDEXABLE === "true";
  const links = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("404"))
      errors.push(message.text());
  });
  for (const [name, path] of routeCases) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(name === "404" ? 404 : 200);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
      path,
    ).toHaveCount(1);
    const robotsMeta = page.locator('meta[name="robots"]');
    if (indexable && name !== "404") await expect(robotsMeta).toHaveCount(0);
    else await expect(robotsMeta).toHaveAttribute("content", /noindex/);
    const canonical = page.locator('link[rel="canonical"]');
    if (name === "404") await expect(canonical).toHaveCount(0);
    else if (process.env.BASIS_SITE_URL) {
      await expect(canonical).toHaveAttribute(
        "href",
        new URL(path, process.env.BASIS_SITE_URL).href,
      );
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /media/,
    );
    const targets = await page
      .locator("a[href]")
      .evaluateAll((anchors) =>
        anchors.map((a) => a.getAttribute("href") ?? ""),
      );
    for (const target of targets)
      if (target.startsWith("/")) links.add(target.split("?")[0]);
  }
  for (const href of links)
    expect((await request.get(href)).ok(), href).toBeTruthy();
  expect(errors).toEqual([]);
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(indexable ? "Allow: /" : "Disallow: /");
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("<urlset");
});

test("environment, size and floor filters persist through reload and history", async ({
  page,
}) => {
  await page.goto("/projects/");
  const catalog = page.locator("[data-catalog]");
  const count = catalog.getByRole("status");
  await expect(count).toHaveText("8 проектов");
  await catalog.getByRole("radio", { name: "У воды" }).check();
  await expect(page).toHaveURL(/site=water/);
  await expect(count).toHaveText("1 проект");
  await catalog.getByLabel("Площадь").selectOption("230-260");
  await catalog.getByLabel("Этажность").selectOption("2");
  await expect(count).toHaveText("0 проектов");
  await expect(
    catalog.getByRole("heading", { name: /по этому сочетанию/i }),
  ).toBeVisible();
  await page.reload();
  await expect(catalog.getByLabel("Этажность")).toHaveValue("2");
  await expect(count).toHaveText("0 проектов");
  await page.goBack();
  await expect(count).toHaveText("1 проект");
  await catalog.getByRole("link", { name: /Дом у воды/ }).click();
  await expect(page).toHaveURL(/projects\/water\//);
  await page.goBack();
  await expect(count).toHaveText("1 проект");
  await catalog.getByRole("button", { name: "Сбросить фильтры" }).click();
  await expect(count).toHaveText("8 проектов");
  expect(new URL(page.url()).search).toBe("");
});

test("calculator updates automatically, rejects boundaries and carries a validated brief", async ({
  page,
}) => {
  await page.goto("/calculator/");
  const area = page.getByLabel("Площадь дома, м²");
  const result = page.locator("[data-estimate-output]");
  await expect(result).toHaveText(/20,6–27,9/);
  for (const value of ["", "79", "601", "80.5"]) {
    await area.fill(value);
    await expect(result).toHaveText("Укажите площадь");
    await expect(
      page.getByRole("link", { name: "Перейти к заявке" }),
    ).toBeHidden();
  }
  for (const [value, expected] of [
    ["80", /7,5–10,1/],
    ["600", /56,2–76,0/],
  ] as const) {
    await area.fill(value);
    await expect(result).toHaveText(expected);
  }
  await area.fill("250");
  await page.getByLabel("Конструкция").selectOption("hybrid");
  await page.getByLabel("Комплектация").selectOption("finish");
  await page.getByLabel("Участок").selectOption("slope");
  await expect(result).toHaveText(/47,9–64,8/);
  await page.reload();
  await expect(area).toHaveValue("250");
  await expect(result).toHaveText(/47,9–64,8/);
  await page.getByRole("link", { name: "Перейти к заявке" }).click();
  await expect(page.getByLabel("Коротко о проекте")).toHaveValue(
    /Площадь: 250 м²[\s\S]*47,9–64,8/,
  );
});

test("demo validates example data, supports editing and completes without transmission", async ({
  page,
}) => {
  await page.goto("/contacts/");
  const network: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") network.push(request.method());
  });
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Проверьте выделенные поля.",
  );
  const name = page.getByLabel("Имя", { exact: true });
  const email = page.getByLabel("Электронная почта");
  await expect(name).toBeFocused();
  await name.fill("Анна");
  await email.fill("demo@invalid-domain.org");
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await email.fill("anna@example.org");
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await expect(
    page.getByRole("heading", { name: "Данные прошли проверку." }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Вернуться к полям" }).click();
  await expect(email).toHaveValue("anna@example.org");
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await page.getByRole("button", { name: "Завершить демо" }).click();
  await expect(
    page.getByRole("heading", { name: "Демонстрация завершена." }),
  ).toBeFocused();
  await expect(email).toHaveValue("");
  expect(network).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
});

test("galleries open on the selected frame and restore keyboard focus", async ({
  page,
}) => {
  for (const [, path] of routeCases.filter(([, path]) =>
    /^\/projects\/[^/]+/.test(path),
  )) {
    const frameCount = [
      "/projects/edge/",
      "/projects/slope/",
      "/projects/water/",
    ].some((route) => route === path)
      ? 7
      : 6;
    await page.goto(path);
    const opening = page.getByRole("link", { name: "Открыть кадр: Интерьер" });
    await opening.click();
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    await expect(modal.getByRole("status")).toHaveText(
      `Интерьер · 2 / ${frameCount}`,
    );
    await expect(modal.locator("img")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(modal.getByRole("status")).toHaveText(
      `Архитектурная деталь · 3 / ${frameCount}`,
    );
    await modal.getByRole("button", { name: "Вперёд" }).click();
    await expect(modal.getByRole("status")).toHaveText(
      `Вход · 4 / ${frameCount}`,
    );
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(opening).toBeFocused();
  }
});

test("mobile menu keyboard dismissal, touch target and navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 414, height: 896 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Меню" });
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await menu.tap();
  else await menu.click();
  const panel = page.getByRole("dialog", { name: "Навигация по сайту" });
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await panel.getByRole("link", { name: "Услуги" }).click();
  await expect(page).toHaveURL(/services\//);
});

test("architectural comparison toggles with keyboard and retains media dimensions", async ({
  page,
}) => {
  await page.goto("/approach/");
  const render = page.getByRole("button", { name: "Визуализация" });
  const scheme = page.getByRole("button", { name: "Чертёж" });
  const surface = page.locator(".comparison-images");
  const dimensions = await surface.boundingBox();
  await render.focus();
  await page.keyboard.press("Enter");
  await expect(render).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-comparison-caption]")).toHaveText(
    "Визуализация вымышленного проекта",
  );
  expect((await surface.boundingBox())?.height).toBe(dimensions?.height);
  await scheme.click();
  await expect(scheme).toHaveAttribute("aria-pressed", "true");
});
