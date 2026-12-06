import { formatEstimate, readEstimate } from "../lib/calculator";

const section = document.querySelector("[data-calculator]");
const form = section?.querySelector<HTMLFormElement>("[data-estimate-form]");
const area = form?.querySelector<HTMLInputElement>('input[name="area"]');
const output = section?.querySelector<HTMLOutputElement>(
  "[data-estimate-output]",
);
const detail = section?.querySelector("[data-estimate-detail]");
const error = section?.querySelector("[data-estimate-error]");
const contact = section?.querySelector<HTMLAnchorElement>(
  "[data-estimate-contact]",
);

if (form && area && output && detail && error && contact) {
  const update = (persist: boolean) => {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string") params.set(key, value);
    }
    const estimate = readEstimate(params);
    if (!estimate) {
      if (persist) history.replaceState(null, "", "/calculator/");
      area.setAttribute("aria-invalid", "true");
      error.textContent = "Введите целую площадь от 80 до 600 м².";
      output.value = "Укажите площадь";
      detail.textContent = "После ввода появится диапазон стоимости.";
      contact.hidden = true;
      return;
    }

    area.removeAttribute("aria-invalid");
    error.textContent = "";
    output.value = formatEstimate(estimate);
    detail.textContent = `Расчёт для дома ${estimate.area} м². Условные ставки для демонстрации.`;
    contact.href = `/contacts/?${params}`;
    contact.hidden = false;
    if (persist) history.replaceState(null, "", `/calculator/?${params}`);
  };

  const restore = () => {
    const estimate = readEstimate(new URLSearchParams(location.search));
    if (estimate) {
      area.value = String(estimate.area);
      const fields = {
        structure: estimate.structure,
        package: estimate.packageKey,
        terrain: estimate.terrain,
      };
      for (const [key, value] of Object.entries(fields)) {
        const field = form.elements.namedItem(key);
        if (field instanceof HTMLSelectElement) field.value = value;
      }
    }
    update(false);
  };

  form.addEventListener("input", () => update(true));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update(true);
    if (area.hasAttribute("aria-invalid")) area.focus();
  });
  addEventListener("popstate", restore);
  restore();
}
