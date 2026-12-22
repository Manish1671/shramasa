import Image from "next/image";
import Link from "next/link";

import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { QuietLink } from "@/components/layout/QuietLink";
import { Section, SectionHeader } from "@/components/layout/Section";
import { buttonVariants } from "@/components/ui/button";
import { getCatalogForDisplay } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const kits = [
  {
    name: "Glow Ritual Kit",
    slug: "glow-ritual-kit",
    copy: "Vitamin C Serum, Hydrating Gel Cream and SPF 50 Sunscreen for daytime glow.",
    image: "/products/glow-ritual-kit.png",
  },
  {
    name: "Hair Repair Ritual Kit",
    slug: "hair-repair-ritual-kit",
    copy: "Shampoo, conditioner, mask and oil for softer, stronger-feeling hair.",
    image: "/products/hair-repair-ritual-kit.png",
  },
  {
    name: "Barrier Repair Kit",
    slug: "barrier-repair-kit",
    copy: "Gentle cleanser, hydrating serum and ceramide cream for dry skin.",
    image: "/products/barrier-repair-kit.png",
  },
  {
    name: "Everyday Body Ritual Kit",
    slug: "everyday-body-ritual-kit",
    copy: "Body wash, scrub and lotion for soft, smooth skin.",
    image: "/products/everyday-body-ritual-kit.png",
  },
];

function priceLine(product: Product | undefined) {
  if (!product) return null;
  const saving = Number(product.compareAtPrice ?? 0) - Number(product.price);
  return saving > 0
    ? `${formatInr(product.price)}, save ${formatInr(saving)}`
    : formatInr(product.price);
}

export async function RitualKits() {
  const [featured, ...rest] = kits;
  let products: Product[] = [];

  try {
    products = await getCatalogForDisplay();
  } catch (error) {
    // The kits still link to their pages, just without a price.
    console.error("Kit prices could not load", error);
  }

  const price = (slug: string) =>
    priceLine(products.find((product) => product.slug === slug));

  return (
    <Section className="pt-0 sm:pt-0 lg:pt-0">
      <div className="rise">
        <div className="grid overflow-hidden rounded-[2rem] bg-primary text-primary-foreground lg:grid-cols-[1fr_1.25fr]">
          <div className="order-2 self-center px-6 py-8 sm:p-12">
            <h2 className="type-h2 text-balance">Glow, in three steps</h2>
            <p className="mt-4 max-w-md text-base leading-[1.6] text-primary-foreground/85 lg:text-lg">
              Vitamin C Serum, Hydrating Gel Cream and SPF 50 Sunscreen in one
              set.
            </p>
            {price(featured.slug) ? (
              <p className="mt-3 text-lg font-medium">{price(featured.slug)}</p>
            ) : null}
            <Link
              href={`/shop/${featured.slug}`}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-7 h-12 bg-apricot px-7 text-base text-primary hover:bg-honey lg:h-14 lg:px-9",
              )}
            >
              Shop the Glow Kit
            </Link>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden lg:order-3">
            <Image
              src={featured.image}
              alt={featured.name}
              fill
              quality={90}
              sizes="(min-width: 1024px) 44rem, 95vw"
              className="object-cover"
            />
          </div>
        </div>

        <SectionHeader
          className="mt-14 lg:mt-20"
          title="More kits"
          action={
            <QuietLink href="/shop?category=ritual-kits">
              Shop all kits
            </QuietLink>
          }
        />
        <ul className="mt-7 grid gap-4 lg:mt-10 lg:grid-cols-3 lg:gap-6">
          {rest.map((kit) => (
            <li key={kit.slug}>
              <Link
                href={`/shop/${kit.slug}`}
                className="group grid h-full grid-cols-[6.5rem_1fr] items-center gap-5 rounded-3xl bg-secondary p-4 transition-colors duration-300 outline-none hover:bg-clay focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[8rem_1fr]"
              >
                <ProductPhotoFrame src={kit.image} alt="" slug={kit.slug} />
                <div>
                  <h3 className="type-h4">{kit.name}</h3>
                  <p className="mt-1.5 text-sm leading-5 text-foreground/75">
                    {kit.copy}
                  </p>
                  {price(kit.slug) ? (
                    <p className="mt-2.5 text-sm font-medium">
                      {price(kit.slug)}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
