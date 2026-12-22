import Link from "next/link";

import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { Section, SectionHeader } from "@/components/layout/Section";
import { getCatalogForDisplay } from "@/lib/catalog";
import { productImagePath } from "@/lib/product-image";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Each links to a search of the products' own ingredient lists. */
const INGREDIENTS = [
  {
    name: "Niacinamide",
    slug: "niacinamide-serum",
    tint: "bg-apricot",
  },
  {
    name: "Hyaluronic acid",
    slug: "hyaluronic-hydration-serum",
    tint: "bg-sage",
  },
  { name: "Vitamin C", slug: "vitamin-c-serum", tint: "bg-honey" },
  { name: "Shea butter", slug: "whipped-body-cream", tint: "bg-clay" },
  { name: "Salicylic acid", slug: "salicylic-acid-cleanser", tint: "bg-rose" },
  { name: "Aloe vera", slug: "aloe-vera-gel", tint: "bg-sage" },
] as const;

function countWith(products: Product[], name: string): number {
  const query = name.toLowerCase();
  return products.filter(
    (product) =>
      product.isActive &&
      [product.name, product.description, product.ingredients].some((text) =>
        text?.toLowerCase().includes(query),
      ),
  ).length;
}

export async function ShopByIngredient() {
  let products: Product[] = [];

  try {
    products = await getCatalogForDisplay();
  } catch (error) {
    // The tiles still link to their results, just without a count.
    console.error("Ingredient counts could not load", error);
  }

  return (
    <Section>
      <SectionHeader title="Shop by ingredient" />
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6 lg:gap-4">
        {INGREDIENTS.map(({ name, slug, tint }) => {
          const count = countWith(products, name);
          return (
            <li key={name}>
              <Link
                href={`/shop?q=${encodeURIComponent(name.toLowerCase())}`}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-3xl px-4 pt-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  tint,
                )}
              >
                <h3 className="text-[1.35rem] leading-tight">{name}</h3>
                {count > 0 ? (
                  <p className="mt-0.5 text-sm text-foreground/80">
                    {count} {count === 1 ? "product" : "products"}
                  </p>
                ) : null}
                <div className="mx-auto mt-auto w-full max-w-40 translate-y-3 pt-3 transition-transform duration-700 ease-out group-hover:translate-y-0 motion-reduce:transform-none">
                  <ProductPhotoFrame
                    src={productImagePath(slug)}
                    alt=""
                    slug={slug}
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
