import { expect, test } from "@playwright/test";
import { routeCases } from "./routes";

test("new environments combine with floors and area in the shareable URL", async ({
  page,
}) => {
  await page.goto("/projects/?site=field&area=230-260&floors=1");
  const count = page.locator("[data-results]");
  await expect(count).toHaveText("1 проект");
  await expect(
    page.getByRole("link", { name: /Дом вокруг сада/ }),
  ).toBeVisible();
  await page.getByLabel("Площадь").selectOption("under-230");
  await expect(
    page.getByRole("link", { name: /Дом в высокой траве/ }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "В саду" }).check();
  await page.getByLabel("Этажность").selectOption("2");
  await expect(page.getByRole("link", { name: /Дом в яблонях/ })).toBeVisible();
  await page.goBack();
  await expect(count).toHaveText("0 проектов");
  await page.goForward();
  await expect(count).toHaveText("1 проект");
});

test("project sheets show the right number of conceptual floor plans", async ({
  page,
}) => {
  await page.goto("/projects/");
  const projects = await page.locator("[data-project]").evaluateAll((cards) =>
    cards.map((card) => ({
      href: card.querySelector("a")?.getAttribute("href") ?? "",
      floors: Number(card.getAttribute("data-floors")),
    })),
  );
  expect(projects).toHaveLength(8);
  for (const { href, floors } of projects) {
    await page.goto(href);
    await expect(page.locator(".floor-plan")).toHaveCount(floors);
    await expect(
      page.getByText("Вымышленная архитектурная концепция", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("[data-gallery-frame]").first()).toHaveAttribute(
      "data-gallery-frame",
      "exterior",
    );
    await expect(page.locator(".gallery-thumb")).toHaveCount(6);
  }
});

test("six articles, five service timelines and twelve keyboard-operable FAQ entries", async ({
  page,
}) => {
  await page.goto("/journal/");
  await expect(page.locator(".journal-card")).toHaveCount(6);
  for (const [, path] of routeCases.filter(([, path]) =>
    /^\/journal\/[^/]+/.test(path),
  )) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "article",
    );
    await expect(
      page.getByRole("link", { name: "Все статьи" }),
    ).toHaveAttribute("href", "/journal/");
  }
  await page.goto("/services/");
  await expect(page.locator(".service-copy")).toHaveCount(5);
  await expect(page.getByText("Ориентир по срокам · демо")).toHaveCount(5);
  await page.goto("/faq/");
  const toggles = page.locator("summary");
  await expect(toggles).toHaveCount(12);
  await toggles.first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
  await page.keyboard.press("Space");
  await expect(page.locator("details").first()).not.toHaveAttribute("open", "");
  await expect(toggles.first()).toBeFocused();
});
