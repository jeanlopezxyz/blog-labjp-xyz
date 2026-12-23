export const CATEGORIES = [
  { id: "kubernetes", icon: "simple-icons:kubernetes", color: "#326CE5" },
  { id: "openshift", icon: "simple-icons:redhatopenshift", color: "#EE0000" },
  { id: "cloud-native", icon: "mdi:cloud-outline", color: "#8B5CF6" },
  { id: "gitops", icon: "mdi:git", color: "#F97316" },
  { id: "automation", icon: "mdi:robot-outline", color: "#A855F7" },
  { id: "ia", icon: "mdi:brain", color: "#F59E0B" },
  { id: "devops", icon: "mdi:infinity", color: "#06B6D4" },
  { id: "comunidad", icon: "mdi:account-group", color: "#22c55e" },
] as const;

export const CATEGORY_IDS = CATEGORIES.map(({ id }) => id) as [
  typeof CATEGORIES[number]["id"],
  ...typeof CATEGORIES[number]["id"][],
];

export type CategoryId = typeof CATEGORIES[number]["id"];
