import { estimateSummary, readEstimate } from "../lib/calculator";

const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
const name = form?.querySelector<HTMLInputElement>("#demo-name");
const email = form?.querySelector<HTMLInputElement>("#demo-email");
const details = form?.querySelector<HTMLTextAreaElement>("#project-brief");
const submit = form?.querySelector<HTMLButtonElement>("[data-contact-submit]");
const review = document.querySelector<HTMLElement>("[data-contact-review]");
const success = document.querySelector<HTMLElement>("[data-contact-success]");
const message = form?.querySelector("[data-contact-error]");

if (
  form &&
  name &&
  email &&
  details &&
  submit &&
  review &&
  success &&
  message
) {
  const estimate = readEstimate(new URLSearchParams(location.search));
  if (estimate) details.value = estimateSummary(estimate);

  const setError = (field: HTMLInputElement, text: string) => {
    const hint = form.querySelector(`[data-field-error="${field.id}"]`);
    if (hint) hint.textContent = text;
    if (text) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  };

  const validate = (field: HTMLInputElement) => {
    if (field === name)
      return field.value.trim().length < 2
        ? "Введите тестовое имя из двух или более символов."
        : "";
    if (!field.validity.valid) return "Укажите тестовый адрес целиком.";
    if (!/@(?:example\.(?:com|org|net)|[a-z0-9.-]+\.test)$/i.test(field.value))
      return "Используйте тестовый адрес, например anna@example.org.";
    return "";
  };

  submit.disabled = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = [name, email].filter((field) => {
      const text = validate(field);
      setError(field, text);
      return Boolean(text);
    });
    if (invalid.length) {
      message.textContent = "Проверьте выделенные поля.";
      invalid[0].focus();
      return;
    }

    message.textContent = "";
    form.hidden = true;
    review.hidden = false;
    review.querySelector("h2")?.focus();
  });

  for (const field of [name, email]) {
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) setError(field, validate(field));
      if (!form.querySelector('[aria-invalid="true"]'))
        message.textContent = "";
    });
  }

  review.querySelector("[data-contact-edit]")?.addEventListener("click", () => {
    review.hidden = true;
    form.hidden = false;
    name.focus();
  });
  review
    .querySelector("[data-contact-confirm]")
    ?.addEventListener("click", () => {
      form.reset();
      review.hidden = true;
      success.hidden = false;
      success.querySelector("h2")?.focus();
    });
  addEventListener("pagehide", () => {
    form.reset();
    if (estimate) details.value = estimateSummary(estimate);
    for (const field of [name, email]) setError(field, "");
    message.textContent = "";
    review.hidden = true;
    success.hidden = true;
    form.hidden = false;
  });
}
