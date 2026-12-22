import Link from "next/link";

import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { QuietLink } from "@/components/layout/QuietLink";
import { Section, SectionHeader } from "@/components/layout/Section";
import { OTHER_CONCERNS } from "@/components/sections/ConcernFinder";
import { categoryTint } from "@/lib/categories";
import { shopConcernHref } from "@/lib/concerns";
import { productImagePath } from "@/lib/product-image";
import { cn } from "@/lib/utils";

const categories = [
  {
    name: "Face Care",
    href: "/shop?category=face-care",
    description: "Cleansers, serums and sunscreen.",
    slug: "niacinamide-serum",
    key: "face-care",
  },
  {
    name: "Hair Care",
    href: "/shop?category=hair-care",
    description: "Shampoos, masks, oils and serums.",
    slug: "nourishing-hair-oil",
    key: "hair-care",
  },
  {
    name: "Body Care",
    href: "/shop?category=body-care",
    description: "Washes, scrubs and lotions.",
    slug: "hydrating-body-lotion",
    key: "body-care",
  },
  {
    name: "Kits",
    href: "/shop?category=ritual-kits",
    description: "Full routines in one set.",
    slug: "hair-repair-ritual-kit",
    key: "ritual-kits",
  },
] as const;

export function Categories() {
  return (
    <Section>
      <div className="rise">
        <SectionHeader
          title="Shop by category"
          action={<QuietLink href="/shop">Shop all</QuietLink>}
        />

        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className={cn(
                "group flex flex-col overflow-hidden rounded-3xl px-4 pt-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6 sm:pt-7",
                categoryTint(category.key),
              )}
            >
              <h3 className="text-[1.6rem] leading-none sm:text-[2rem]">
                {category.name}
              </h3>
              <p className="mt-2 mb-5 text-sm leading-5 text-foreground/80">
                {category.description}
              </p>
              <div className="mt-auto translate-y-3 transition-transform duration-700 ease-out group-hover:translate-y-0 motion-reduce:transform-none">
                <ProductPhotoFrame
                  src={productImagePath(category.slug)}
                  alt=""
                  slug={category.slug}
                />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-0 text-sm">
          <span className="text-muted-foreground">More to help with</span>
          {OTHER_CONCERNS.map((concern) => (
            <Link
              key={concern.slug}
              href={shopConcernHref(concern.slug)}
              className="py-2.5 underline decoration-foreground/30 underline-offset-4 transition-colors duration-300 hover:decoration-foreground"
            >
              {concern.name}
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
