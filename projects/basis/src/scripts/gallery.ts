const gallery = document.querySelector("[data-gallery]");
const dialog = gallery?.querySelector<HTMLDialogElement>("dialog");
const viewport = dialog?.querySelector<HTMLElement>("[data-gallery-image]");
const caption = dialog?.querySelector("[data-gallery-caption]");
const error = dialog?.querySelector<HTMLElement>("[data-gallery-error]");
const frames = Array.from(
  gallery?.querySelectorAll<HTMLTemplateElement>("[data-gallery-frame]") ?? [],
);

if (gallery && dialog && viewport && caption && error && frames.length) {
  let index = 0;
  let trigger: HTMLAnchorElement | undefined;

  const render = () => {
    const frame = frames[index];
    const label = `${frame.dataset.label} · ${index + 1} / ${frames.length}`;
    const content = frame.content.cloneNode(true);
    const retryHadFocus = error.contains(document.activeElement);
    viewport.replaceChildren(content);
    error.hidden = true;
    viewport.hidden = false;
    caption.textContent = label;
    const image = viewport.querySelector("img");
    if (!image) return;
    if (retryHadFocus)
      dialog.querySelector<HTMLElement>("[data-gallery-next]")?.focus();

    image.addEventListener(
      "error",
      () => {
        if (!image.isConnected) return;
        viewport.hidden = true;
        error.hidden = false;
        caption.textContent = `${label} · кадр недоступен`;
      },
      { once: true },
    );
    image.loading = "eager";
  };

  const move = (step: number) => {
    index = (index + step + frames.length) % frames.length;
    render();
  };

  gallery
    .querySelectorAll<HTMLAnchorElement>("[data-gallery-open]")
    .forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        const start = frames.findIndex(
          (frame) => frame.dataset.galleryFrame === link.dataset.galleryOpen,
        );
        if (start < 0) return;
        event.preventDefault();
        trigger = link;
        index = start;
        dialog.showModal();
        render();
      });
    });
  dialog
    .querySelector("[data-gallery-close]")
    ?.addEventListener("click", () => dialog.close());
  dialog
    .querySelector("[data-gallery-previous]")
    ?.addEventListener("click", () => move(-1));
  dialog
    .querySelector("[data-gallery-next]")
    ?.addEventListener("click", () => move(1));
  dialog
    .querySelector("[data-gallery-retry]")
    ?.addEventListener("click", render);
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  });
  dialog.addEventListener("close", () => {
    viewport.replaceChildren();
    trigger?.focus({ preventScroll: true });
  });
}
