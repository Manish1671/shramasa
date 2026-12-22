/**
 * One short line per product for cards, condensed from each product's own
 * description. Products without an entry simply show no line.
 */
const PRODUCT_BENEFITS: Record<string, string> = {
  "gentle-gel-cleanser": "Light daily cleanse, soft finish",
  "cream-comfort-cleanser": "Removes makeup, comforts dry skin",
  "salicylic-acid-cleanser": "For congested skin",
  "gentle-cleansing-oil": "Melts sunscreen and makeup",
  "vitamin-c-serum": "For brighter, more even-looking skin",
  "niacinamide-serum": "For smoother-looking texture",
  "hyaluronic-hydration-serum": "Deep hydration, plumper feel",
  "hydrating-toner": "Alcohol-free and refreshing",
  "ceramide-moisturizer": "Lasting moisture for dry skin",
  "hydrating-gel-cream": "Light moisture, no heavy feel",
  "acne-spot-gel": "Targets the look of blemishes",
  "aha-bha-exfoliating-serum": "Smooths the look of rough texture",
  "spf-50-sunscreen": "Light daily broad-spectrum SPF",
  "aloe-vera-gel": "Cools and soothes after sun",
  "radiance-face-mask": "Weekly brightening mask",
  "hair-growth-serum": "For fuller-looking hair",
  "strengthening-shampoo": "For stronger, softer-feeling hair",
  "anti-dandruff-shampoo": "Helps reduce visible flakes",
  "nourishing-conditioner": "Detangles and softens",
  "repair-hair-mask": "Weekly care for dry, stressed hair",
  "nourishing-hair-oil": "Smooths dry lengths",
  "scalp-balance-serum": "Keeps scalp fresh between washes",
  "leave-in-conditioner": "Helps reduce frizz",
  "hydrating-body-lotion": "Absorbs fast, not greasy",
  "gentle-body-wash": "Mild daily cleanse",
  "botanical-shower-gel": "Clean, lightly scented skin",
  "whipped-body-cream": "Rich moisture for dry areas",
  "smoothing-body-scrub": "Polishes away dull skin",
  "pure-glycerin-soap": "Gentle, clear cleansing bar",
  "fresh-balance-underarm-roll-on": "Light, clean freshness",
  "nourishing-lip-balm": "Softens dry lips",
  "spf-30-lip-balm": "Daily sun care for lips",
  "overnight-lip-mask": "Softer lips by morning",
  "forest-veil-solid-perfume": "Green, warm everyday scent",
  "glow-ritual-kit": "Three-step daytime glow set",
  "hair-repair-ritual-kit": "Four-step care for stronger-feeling hair",
  "barrier-repair-kit": "Cleanse, hydrate, moisturise",
  "everyday-body-ritual-kit": "Wash, scrub and lotion",
};

export function productBenefit(slug: string): string | null {
  return PRODUCT_BENEFITS[slug] ?? null;
}
