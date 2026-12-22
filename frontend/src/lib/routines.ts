import type { Product } from "@/lib/types";

/** When to use each product, condensed from its own "How to use" text. */
const PRODUCT_WHEN: Record<string, string> = {
  "gentle-gel-cleanser": "Morning and evening",
  "cream-comfort-cleanser": "Morning or evening",
  "salicylic-acid-cleanser": "Once or twice daily",
  "gentle-cleansing-oil": "On dry skin, then rinse",
  "hydrating-toner": "After cleansing, before serum",
  "vitamin-c-serum": "Before moisturiser",
  "niacinamide-serum": "Morning and evening",
  "hyaluronic-hydration-serum": "On damp skin, before moisturiser",
  "aha-bha-exfoliating-serum": "Evenings, 2–3 times a week",
  "acne-spot-gel": "Once or twice daily",
  "radiance-face-mask": "1–2 times a week",
  "hydrating-gel-cream": "Daily, after serum",
  "ceramide-moisturizer": "Morning and evening, after serum",
  "aloe-vera-gel": "As needed",
  "spf-50-sunscreen": "Last step every morning",
  "nourishing-hair-oil": "At least 30 minutes before washing",
  "strengthening-shampoo": "On wet hair and scalp",
  "anti-dandruff-shampoo": "2–3 times a week",
  "nourishing-conditioner": "After shampoo, 2–3 minutes",
  "repair-hair-mask": "Weekly, 5–10 minutes",
  "leave-in-conditioner": "On damp hair, no rinsing",
  "hair-growth-serum": "Once daily, on a clean scalp",
  "scalp-balance-serum": "After washing or on dry hair",
  "gentle-body-wash": "Daily, on wet skin",
  "botanical-shower-gel": "On wet skin",
  "pure-glycerin-soap": "With water, then rinse",
  "smoothing-body-scrub": "1–2 times a week",
  "hydrating-body-lotion": "On clean skin",
  "whipped-body-cream": "After bathing",
  "fresh-balance-underarm-roll-on": "On clean, dry underarms",
  "spf-30-lip-balm": "Before going in the sun",
  "nourishing-lip-balm": "Through the day",
  "overnight-lip-mask": "Before bed",
  "forest-veil-solid-perfume": "On pulse points",
  "glow-ritual-kit": "Every morning",
  "barrier-repair-kit": "Morning and night",
};

export function productWhen(slug: string): string | null {
  return PRODUCT_WHEN[slug] ?? null;
}

type RoutineStep = {
  label: string;
  /** The first product is the one suggested by default. */
  slugs: string[];
  /** Only shown for the products that belong to it. */
  optional?: boolean;
};

type RoutineDefinition = { id: string; label: string; steps: RoutineStep[] };

const ROUTINES: RoutineDefinition[] = [
  {
    id: "face",
    label: "Face",
    steps: [
      {
        label: "Cleanse",
        slugs: [
          "gentle-gel-cleanser",
          "cream-comfort-cleanser",
          "salicylic-acid-cleanser",
          "gentle-cleansing-oil",
        ],
      },
      { label: "Tone", slugs: ["hydrating-toner"], optional: true },
      {
        label: "Treat",
        slugs: [
          "vitamin-c-serum",
          "niacinamide-serum",
          "hyaluronic-hydration-serum",
          "aha-bha-exfoliating-serum",
          "acne-spot-gel",
          "radiance-face-mask",
        ],
      },
      {
        label: "Moisturise",
        slugs: ["hydrating-gel-cream", "ceramide-moisturizer", "aloe-vera-gel"],
      },
      { label: "Protect", slugs: ["spf-50-sunscreen"] },
    ],
  },
  {
    id: "hair",
    label: "Hair",
    steps: [
      { label: "Oil", slugs: ["nourishing-hair-oil"] },
      {
        label: "Wash",
        slugs: ["strengthening-shampoo", "anti-dandruff-shampoo"],
      },
      {
        label: "Condition",
        slugs: ["nourishing-conditioner", "repair-hair-mask"],
      },
      {
        label: "Finish",
        slugs: [
          "leave-in-conditioner",
          "hair-growth-serum",
          "scalp-balance-serum",
        ],
      },
    ],
  },
  {
    id: "body",
    label: "Body",
    steps: [
      {
        label: "Wash",
        slugs: [
          "gentle-body-wash",
          "botanical-shower-gel",
          "pure-glycerin-soap",
        ],
      },
      { label: "Scrub", slugs: ["smoothing-body-scrub"] },
      {
        label: "Moisturise",
        slugs: ["hydrating-body-lotion", "whipped-body-cream"],
      },
      {
        label: "Freshen",
        slugs: ["fresh-balance-underarm-roll-on"],
        optional: true,
      },
    ],
  },
  {
    id: "lips",
    label: "Lips",
    steps: [
      { label: "Protect", slugs: ["spf-30-lip-balm"] },
      { label: "Soften", slugs: ["nourishing-lip-balm"] },
      { label: "Overnight", slugs: ["overnight-lip-mask"] },
    ],
  },
];

/** Only what the routine list draws, so little is sent to the browser. */
export type RoutineItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  inStock: boolean;
  step: string;
  when: string | null;
};

export type Routine = { id: string; label: string; items: RoutineItem[] };

function buildRoutine(
  routine: RoutineDefinition,
  catalog: Product[],
  currentSlug?: string,
): Routine {
  const items = routine.steps.flatMap((step): RoutineItem[] => {
    const isCurrent = currentSlug != null && step.slugs.includes(currentSlug);
    if (step.optional && !isCurrent) return [];

    const slug = isCurrent ? currentSlug : step.slugs[0];
    const product = catalog.find((item) => item.slug === slug && item.isActive);
    if (!product) return [];

    return [
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        inStock: product.stock > 0,
        step: step.label,
        when: productWhen(product.slug),
      },
    ];
  });

  return { id: routine.id, label: routine.label, items };
}

/** The suggested face, hair and body routines. */
export function mainRoutines(catalog: Product[]): Routine[] {
  return ROUTINES.filter((routine) => routine.id !== "lips")
    .map((routine) => buildRoutine(routine, catalog))
    .filter((routine) => routine.items.length > 1);
}

/** The routine a product belongs to, with that product in its own step. */
export function routineForProduct(
  slug: string,
  catalog: Product[],
): Routine | null {
  const definition = ROUTINES.find((routine) =>
    routine.steps.some((step) => step.slugs.includes(slug)),
  );
  if (!definition) return null;

  const routine = buildRoutine(definition, catalog, slug);
  return routine.items.length > 1 ? routine : null;
}

/** The products a kit names in its own "Includes: …" text. */
export function kitContents(kit: Product, catalog: Product[]): Product[] {
  const match = kit.ingredients?.match(/^includes:\s*([^.]+)/i);
  if (!match) return [];

  return match[1]
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .map((name) =>
      catalog.find((item) => item.isActive && item.name.toLowerCase() === name),
    )
    .filter((item): item is Product => item != null);
}

/** Next steps for what is already in the cart, leaving out what it covers. */
export function cartSuggestions(
  cartSlugs: string[],
  catalog: Product[],
  limit = 4,
): Product[] {
  const covered = new Set(cartSlugs);
  for (const slug of cartSlugs) {
    const product = catalog.find((item) => item.slug === slug);
    if (product) {
      kitContents(product, catalog).forEach((item) => covered.add(item.slug));
    }
  }

  const suggestions = new Set<string>();
  for (const routine of ROUTINES) {
    if (!routine.steps.some((step) => step.slugs.some((s) => covered.has(s)))) {
      continue;
    }
    for (const step of routine.steps) {
      if (!step.optional && !step.slugs.some((slug) => covered.has(slug))) {
        suggestions.add(step.slugs[0]);
      }
    }
  }

  return [...suggestions]
    .map((slug) => catalog.find((item) => item.slug === slug))
    .filter(
      (item): item is Product =>
        item != null && item.isActive && item.stock > 0,
    )
    .slice(0, limit);
}
