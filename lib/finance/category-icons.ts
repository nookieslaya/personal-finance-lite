export const CATEGORY_ICON_VALUES = [
  "activity",
  "utensils",
  "car",
  "tv",
  "shopping-bag",
  "receipt",
  "heart",
] as const;

export type CategoryIconKey = (typeof CATEGORY_ICON_VALUES)[number];

export const CATEGORY_ICON_OPTIONS: Array<{ value: CategoryIconKey; label: string }> = [
  { value: "activity", label: "Default" },
  { value: "utensils", label: "Food & Dining" },
  { value: "car", label: "Transportation" },
  { value: "tv", label: "Entertainment" },
  { value: "shopping-bag", label: "Shopping" },
  { value: "receipt", label: "Bills & Utilities" },
  { value: "heart", label: "Healthcare" },
];

export function isCategoryIconKey(value: string): value is CategoryIconKey {
  return (CATEGORY_ICON_VALUES as readonly string[]).includes(value);
}

export function resolveCategoryIconKey(icon: string | null | undefined, slug: string): CategoryIconKey {
  if (icon && isCategoryIconKey(icon)) {
    return icon;
  }

  if (slug === "food-dining") return "utensils";
  if (slug === "transportation") return "car";
  if (slug === "entertainment") return "tv";
  if (slug === "shopping") return "shopping-bag";
  if (slug === "bills-utilities") return "receipt";
  if (slug === "healthcare") return "heart";
  return "activity";
}
