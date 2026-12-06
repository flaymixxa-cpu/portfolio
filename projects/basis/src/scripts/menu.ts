const menu = document.querySelector<HTMLDialogElement>("#mobile-menu");
const open = document.querySelector<HTMLButtonElement>("[data-menu-open]");
const close = menu?.querySelector<HTMLButtonElement>("[data-menu-close]");
const desktop = matchMedia("(min-width: 1150px)");

if (menu && open && close) {
  open.addEventListener("click", () => {
    menu.showModal();
    open.setAttribute("aria-expanded", "true");
  });

  close.addEventListener("click", () => menu.close());
  menu.addEventListener("close", () => {
    open.setAttribute("aria-expanded", "false");
    if (!desktop.matches) open.focus({ preventScroll: true });
  });
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => menu.close());
  });
  desktop.addEventListener("change", () => {
    if (desktop.matches && menu.open) menu.close();
  });
}
