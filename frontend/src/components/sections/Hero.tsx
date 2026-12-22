import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getCatalogForDisplay } from "@/lib/catalog";
import { formatInr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

import heroPhoto from "../../../public/hero-shramasa.jpg";

/** Positions are percentages of the photo, so tags stay on their bottles. */
const TAGS = [
  {
    slug: "niacinamide-serum",
    label: "Niacinamide Serum",
    position: "top-[35.5%] left-[49.5%]",
  },
  {
    slug: "salicylic-acid-cleanser",
    label: "Salicylic Cleanser",
    position: "top-[27.5%] left-[74%] hidden lg:flex",
  },
  {
    slug: "hydrating-gel-cream",
    label: "Gel Cream",
    position: "top-[74%] right-[2%] lg:right-[10%]",
  },
];

/** A soft branch shadow that sways over the wall in the photo. */
function LeafShadow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 300"
      className="hero-leaves pointer-events-none absolute -top-6 -left-10 w-[24rem] opacity-[0.13] mix-blend-multiply blur-[7px] lg:w-[44rem]"
      fill="#5a3a12"
    >
      <path
        d="M0 8 Q170 60 330 210"
        stroke="#5a3a12"
        strokeWidth="5"
        fill="none"
      />
      {[
        [60, 8, 20],
        [92, 62, 75],
        [132, 34, 25],
        [160, 104, 80],
        [205, 74, 32],
        [222, 158, 85],
        [268, 122, 40],
        [282, 212, 88],
        [330, 178, 48],
      ].map(([x, y, angle]) => (
        <ellipse
          key={x}
          cx={x}
          cy={y}
          rx="38"
          ry="13"
          transform={`rotate(${angle} ${x} ${y})`}
        />
      ))}
    </svg>
  );
}

export async function Hero() {
  let products: Product[] = [];

  try {
    products = await getCatalogForDisplay();
  } catch (error) {
    // The tags still link to their products, just without a price.
    console.error("Banner prices could not load", error);
  }

  return (
    <section className="hero relative isolate overflow-hidden bg-[#ecd4ae] pt-[6.75rem] lg:pt-0">
      {/* Lets clicks through to the tags behind it. */}
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[80rem] px-6 pt-4 sm:px-8 sm:pt-8 lg:px-10 lg:pt-[clamp(9.5rem,13.5vw,14rem)] xl:px-0 xl:max-w-[min(80rem,calc(100%-5rem))]">
        <div className="reveal pointer-events-auto max-w-[30rem] text-primary lg:max-w-[38%] xl:max-w-[34rem]">
          <h1 className="text-[clamp(2.75rem,12vw,3.6rem)] leading-[0.99] font-medium tracking-[-0.028em] lg:text-[clamp(3.4rem,5.6vw,5.4rem)]">
            Simple care for{" "}
            <span className="whitespace-nowrap">healthy-looking</span> skin and
            hair.
          </h1>

          <p className="mt-3 max-w-[25rem] text-base leading-[1.55] lg:mt-5 lg:text-lg">
            Cleansers, serums, moisturisers and hair care for every day.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-8">
            <Link
              href="/shop"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 px-7 text-base lg:h-14 lg:px-9",
              )}
            >
              Shop all products
            </Link>
            <Link href="/#bestsellers" className="link-quiet py-2">
              See bestsellers
            </Link>
          </div>
        </div>
      </div>

      <div className="hero-scene">
        <div className="hero-drift absolute inset-0">
          <Image
            src={heroPhoto}
            alt="Shramasa face, hair, and body care arranged on stone in warm sunlight"
            fill
            preload
            placeholder="blur"
            quality={90}
            sizes="(max-width: 640px) 170vw, (max-width: 1024px) 100vw, max(100vw, 60rem)"
            className="object-cover"
          />
          {TAGS.map((tag, index) => {
            const product = products.find((item) => item.slug === tag.slug);
            return (
              <Link
                key={tag.slug}
                href={`/shop/${tag.slug}`}
                style={{ animationDelay: `${0.5 + index * 0.18}s` }}
                className={cn(
                  "hero-tag absolute z-20 before:absolute before:-inset-2 before:content-[''] flex items-center gap-2 rounded-full bg-card py-1.5 pr-3 pl-2.5 text-xs font-medium whitespace-nowrap text-primary shadow-[0_6px_20px_#4a2f0a2e] transition-colors duration-300 outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring lg:py-2 lg:pr-4 lg:pl-3 lg:text-sm",
                  tag.position,
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[#d9822b]"
                />
                {tag.label}
                {product ? (
                  <span className="font-normal opacity-75">
                    {formatInr(product.price)}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>

      <LeafShadow />
    </section>
  );
}
