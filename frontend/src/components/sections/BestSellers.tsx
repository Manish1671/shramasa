import { ProductCard } from "@/components/commerce/ProductCard";
import { QuietLink } from "@/components/layout/QuietLink";
import { Section, SectionHeader } from "@/components/layout/Section";
import { getCatalogForDisplay } from "@/lib/catalog";
import type { Product } from "@/lib/types";

const FEATURED_SLUGS = [
  "vitamin-c-serum",
  "ceramide-moisturizer",
  "spf-50-sunscreen",
  "hair-growth-serum",
  "nourishing-hair-oil",
  "hydrating-body-lotion",
];

export async function BestSellers() {
  let products: Product[] = [];

  try {
    const all = await getCatalogForDisplay();
    const active = all.filter((product) => product.isActive);
    const preferred = FEATURED_SLUGS.map((slug) =>
      active.find((product) => product.slug === slug),
    ).filter((product): product is Product => Boolean(product));

    products =
      preferred.length >= 4 ? preferred.slice(0, 4) : active.slice(0, 4);
  } catch (error) {
    console.error("Bestsellers could not load", error);
  }

  return (
    <Section
      id="bestsellers"
      tone="honey"
      className="mt-8 scroll-mt-24 pt-9 sm:pt-16 lg:mt-20 lg:pt-20"
    >
      <div>
        <SectionHeader
          title="Bestsellers"
          action={<QuietLink href="/shop">Shop all</QuietLink>}
        />

        {products.length === 0 ? (
          <p className="mt-14 text-sm text-muted-foreground">
            We could not load our bestsellers just now. You can still shop all
            products.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-9 sm:mt-8 sm:gap-x-8 sm:gap-y-12 lg:mt-10 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showDescription={false}
              />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
