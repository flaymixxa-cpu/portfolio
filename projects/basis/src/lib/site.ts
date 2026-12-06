export const navigation = [
  { href: "/projects/", label: "Проекты" },
  { href: "/approach/", label: "Подход" },
  { href: "/services/", label: "Услуги" },
  { href: "/studio/", label: "Бюро" },
  { href: "/journal/", label: "Журнал" },
  { href: "/calculator/", label: "Калькулятор" },
];

export const routes = [
  "/",
  ...navigation.map(({ href }) => href),
  "/contacts/",
  "/faq/",
];
export const visualization = "Визуализация вымышленного проекта";
export const mediaKinds = [
  "exterior",
  "interior",
  "detail",
  "entry",
  "garden",
  "study",
  "scheme",
] as const;
export type MediaKind = (typeof mediaKinds)[number];

export const mediaLabels: Record<MediaKind, string> = {
  exterior: "Экстерьер",
  interior: "Интерьер",
  detail: "Архитектурная деталь",
  entry: "Вход",
  garden: "Участок и терраса",
  study: "Другой ракурс",
  scheme: "Концептуальная схема",
};
