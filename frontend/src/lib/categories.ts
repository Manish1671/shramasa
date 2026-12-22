export const CATEGORY_COPY: Record<
  string,
  { title: string; description: string }
> = {
  "face-care": {
    title: "Face Care",
    description: "Cleansers, serums, moisturisers and sunscreen.",
  },
  "hair-care": {
    title: "Hair Care",
    description: "Shampoos, conditioners, masks, oils and serums.",
  },
  "body-care": {
    title: "Body Care",
    description: "Washes, scrubs, lotions and creams.",
  },
  "ritual-kits": {
    title: "Kits",
    description: "Full routines in one set.",
  },
  "lip-fragrance": {
    title: "Lip & Fragrance",
    description: "Lip balms, a lip mask and solid perfume.",
  },
};

const CATEGORY_TINT: Record<string, string> = {
  "face-care": "bg-apricot",
  "hair-care": "bg-sage",
  "body-care": "bg-clay",
  "ritual-kits": "bg-rose",
};

/** Each category's own colour, the same one everywhere it appears. */
export function categoryTint(slug: string): string {
  return CATEGORY_TINT[slug] ?? "bg-honey";
}
