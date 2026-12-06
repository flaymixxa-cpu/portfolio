import { mkdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { routeCases } from "./routes";

const widths = [320, 375, 390, 414, 768, 1024, 1440, 1920];
const directory = "artifacts/screenshots";

for (const width of widths) {
  test(`viewport ${width}: no horizontal overflow on all routes`, async ({
    page,
  }) => {
    await mkdir(directory, { recursive: true });
    await page.setViewportSize({ width, height: width <= 768 ? 896 : 1024 });
    for (const [name, path] of routeCases) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      if (width === 390 || width === 414 || width === 1440) {
        const failed = await page
          .locator("main img")
          .evaluateAll(async (images) => {
            const loaded = await Promise.all(
              images.map(async (image) => {
                if (!(image instanceof HTMLImageElement)) return "";
                image.loading = "eager";
                try {
                  await image.decode();
                  return "";
                } catch {
                  return image.currentSrc || image.src;
                }
              }),
            );
            return loaded.filter(Boolean);
          });
        expect(failed, `${path} images`).toEqual([]);
        await page.screenshot({
          path: `${directory}/${width}-${name}.png`,
          fullPage: true,
        });
      } else {
        await page.screenshot({
          path: `${directory}/${width}-${name}.jpg`,
          quality: 86,
        });
      }
    }
  });
}

test("capture interactive mobile states", async ({ page }) => {
  await mkdir(directory, { recursive: true });
  await page.setViewportSize({ width: 414, height: 896 });
  const capture = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `${directory}/state-${name}.png`,
      fullPage: true,
    });
  };

  await page.goto("/");
  await page.getByRole("button", { name: "Меню" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await capture("mobile-menu");
  await page.goto("/projects/?site=water&floors=2");
  await expect(page.locator("[data-empty]")).toBeVisible();
  await capture("catalog-empty");
  await page.goto("/approach/");
  await page.getByRole("button", { name: "Визуализация" }).click();
  await expect(
    page.getByRole("button", { name: "Визуализация" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.locator(".comparison-render img").evaluate((image) => {
    if (image instanceof HTMLImageElement) return image.decode();
  });
  await capture("comparison-render");
  await page.goto("/projects/water/");
  await page.getByRole("link", { name: "Открыть кадр: Интерьер" }).click();
  await page
    .getByRole("dialog")
    .locator("img")
    .evaluate((image) => {
      if (image instanceof HTMLImageElement) return image.decode();
    });
  await capture("gallery");
  await page.goto("/calculator/");
  await page.getByLabel("Площадь дома, м²").fill("79");
  await expect(page.locator("[data-estimate-error]")).toBeVisible();
  await capture("calculator-error");
  await page.getByLabel("Площадь дома, м²").fill("250");
  await page.getByRole("link", { name: "Перейти к заявке" }).click();
  await expect(page.getByLabel("Коротко о проекте")).toHaveValue(
    /Площадь: 250/,
  );
  await capture("request-prefill");
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await capture("request-error");
  await page.getByLabel("Имя", { exact: true }).fill("Анна");
  await page.getByLabel("Электронная почта").fill("anna@example.org");
  await page.getByRole("button", { name: "Отправить демо" }).click();
  await page.getByRole("button", { name: "Завершить демо" }).click();
  await expect(
    page.getByRole("heading", { name: "Демонстрация завершена." }),
  ).toBeVisible();
  await capture("request-success");
});
