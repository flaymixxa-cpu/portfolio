const comparison = document.querySelector<HTMLElement>("[data-comparison]");
const switcher = comparison?.querySelector<HTMLElement>(".comparison-switch");
const caption = comparison?.querySelector<HTMLElement>(
  "[data-comparison-caption]",
);
const scheme = comparison?.querySelector(".comparison-scheme");
const render = comparison?.querySelector(".comparison-render");

if (comparison && switcher && caption && scheme && render) {
  const controls = switcher.querySelectorAll<HTMLButtonElement>("[data-view]");
  const activate = (view: "scheme" | "exterior") => {
    comparison.dataset.active = view;
    controls.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.view === view)),
    );
    scheme.setAttribute("aria-hidden", String(view !== "scheme"));
    render.setAttribute("aria-hidden", String(view !== "exterior"));
    caption.textContent = caption.dataset[view] ?? "";
  };

  controls.forEach((button) => {
    button.addEventListener("click", () =>
      activate(button.dataset.view === "exterior" ? "exterior" : "scheme"),
    );
  });
  activate("scheme");
}
