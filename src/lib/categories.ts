export const CATEGORIES = [
  { id: "kubernetes" },
  { id: "openshift" },
  { id: "cloud-native" },
  { id: "gitops" },
  { id: "automation" },
  { id: "ia" },
  { id: "devops" },
  { id: "comunidad" },
] as const;

export const CATEGORY_IDS = CATEGORIES.map(({ id }) => id) as [
  typeof CATEGORIES[number]["id"],
  ...typeof CATEGORIES[number]["id"][],
];

export type CategoryId = typeof CATEGORIES[number]["id"];
