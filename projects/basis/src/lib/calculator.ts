export const areaLimits = { min: 80, max: 600 };

export const packages = {
  shell: { label: "Тёплый контур", rate: 110_200 },
  prep: { label: "Предчистовая", rate: 145_000 },
  finish: { label: "С отделкой", rate: 183_000 },
};

export const structures = {
  masonry: { label: "Каменная", factor: 1 },
  frame: { label: "Каркасная", factor: 0.9 },
  hybrid: { label: "Комбинированная", factor: 1.12 },
};

export const terrains = {
  even: { label: "Ровный", factor: 1 },
  slope: { label: "Склон", factor: 1.1 },
};

export function readEstimate(params: URLSearchParams) {
  const area = Number(params.get("area"));
  const packageKey = params.get("package");
  const structure = params.get("structure");
  const terrain = params.get("terrain");
  if (
    !Number.isInteger(area) ||
    area < areaLimits.min ||
    area > areaLimits.max ||
    !isKey(packages, packageKey) ||
    !isKey(structures, structure) ||
    !isKey(terrains, terrain)
  )
    return null;

  const base =
    area *
    packages[packageKey].rate *
    structures[structure].factor *
    terrains[terrain].factor;
  return {
    area,
    packageKey,
    structure,
    terrain,
    low: base * 0.85,
    high: base * 1.15,
  };
}

function isKey<T extends object>(
  record: T,
  key: string | null,
): key is keyof T & string {
  return key !== null && Object.hasOwn(record, key);
}

export const defaultEstimateParams =
  "area=220&structure=masonry&package=shell&terrain=even";

export function formatEstimate(
  estimate: NonNullable<ReturnType<typeof readEstimate>>,
) {
  const format = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${format.format(estimate.low / 1e6)}–${format.format(estimate.high / 1e6)} млн ₽`;
}

export function estimateSummary(
  estimate: NonNullable<ReturnType<typeof readEstimate>>,
) {
  return [
    `Площадь: ${estimate.area} м²`,
    `Конструкция: ${structures[estimate.structure].label.toLowerCase()}`,
    `Комплектация: ${packages[estimate.packageKey].label.toLowerCase()}`,
    `Участок: ${terrains[estimate.terrain].label.toLowerCase()}`,
    `Ориентир: ${formatEstimate(estimate)}`,
  ].join("\n");
}
