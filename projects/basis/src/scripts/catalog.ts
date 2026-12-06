import { projectCount, siteKinds } from "../lib/catalog";

const root = document.querySelector("[data-catalog]");
const form = root?.querySelector<HTMLFormElement>("[data-filters]");
const cards = Array.from(
  root?.querySelectorAll<HTMLElement>("[data-project]") ?? [],
);
const result = root?.querySelector("[data-results]");
const empty = root?.querySelector<HTMLElement>("[data-empty]");
const keys = ["site", "area", "floors"] as const;
const sites = new Set<string>(siteKinds);
const floors = new Set(["1", "2"]);
const bands: Record<string, (area: number) => boolean> = {
  "under-230": (area) => area < 230,
  "230-260": (area) => area >= 230 && area <= 260,
  "over-260": (area) => area > 260,
};

function filterState(params: URLSearchParams) {
  const site = params.get("site") ?? "";
  const area = params.get("area") ?? "";
  const floor = params.get("floors") ?? "";
  return {
    site: sites.has(site) ? site : "",
    area: Object.hasOwn(bands, area) ? area : "",
    floors: floors.has(floor) ? floor : "",
  };
}

function apply(filters: ReturnType<typeof filterState>) {
  let matches = 0;
  for (const card of cards) {
    const siteMatches = !filters.site || filters.site === card.dataset.site;
    const floorMatches =
      !filters.floors || filters.floors === card.dataset.floors;
    const areaMatches =
      !filters.area || bands[filters.area](Number(card.dataset.area));
    card.hidden = !(siteMatches && floorMatches && areaMatches);
    if (!card.hidden) matches++;
  }
  if (result) result.textContent = projectCount(matches);
  if (empty) empty.hidden = matches > 0;
}

function readUrl() {
  const filters = filterState(new URLSearchParams(location.search));
  if (form) {
    for (const input of form.querySelectorAll<HTMLInputElement>(
      'input[name="site"]',
    )) {
      input.checked = input.value === filters.site;
    }
    for (const key of ["area", "floors"] as const) {
      const field = form.elements.namedItem(key);
      if (field instanceof HTMLSelectElement) field.value = filters[key];
    }
  }
  apply(filters);
}

function writeUrl(filters: ReturnType<typeof filterState>) {
  const url = new URL(location.href);
  for (const key of keys) {
    if (filters[key]) url.searchParams.set(key, filters[key]);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.pushState(null, "", url);
  apply(filters);
}

if (form) {
  const update = () => {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const key of keys) params.set(key, String(data.get(key) ?? ""));
    writeUrl(filterState(params));
  };
  form.addEventListener("change", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    writeUrl({ site: "", area: "", floors: "" });
    readUrl();
  });
  root?.querySelector("[data-clear]")?.addEventListener("click", () => {
    form.reset();
    form.querySelector<HTMLInputElement>('input[name="site"]:checked')?.focus();
  });
  addEventListener("popstate", readUrl);
  readUrl();
}
