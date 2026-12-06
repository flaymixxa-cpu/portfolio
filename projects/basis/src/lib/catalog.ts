export const siteKinds = [
  "forest",
  "slope",
  "water",
  "field",
  "coast",
  "garden",
] as const;

export const siteLabels: Record<(typeof siteKinds)[number], string> = {
  forest: "У леса",
  slope: "На склоне",
  water: "У воды",
  field: "В поле",
  coast: "В дюнах",
  garden: "В саду",
};

const projectPlural = new Intl.PluralRules("ru");

export function projectCount(count: number) {
  const category = projectPlural.select(count);
  const noun =
    category === "one" ? "проект" : category === "few" ? "проекта" : "проектов";
  return `${count} ${noun}`;
}
