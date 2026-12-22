import Link from "next/link";

import { StoreImage } from "@/components/commerce/StoreImage";
import { Section, SectionHeader } from "@/components/layout/Section";
import {
  CONCERNS,
  concernPhotoPath,
  shopConcernHref,
  type Concern,
} from "@/lib/concerns";

/** Two even rows of tiles; every other concern stays one click away below. */
const TILE_SLUGS = [
  "pigmentation-dark-spots",
  "acne-breakouts",
  "dullness-glow",
  "dryness-dehydration",
  "hair-fall-weakness",
  "dandruff-scalp-care",
  "frizz-smoothness",
  "body-dryness",
];

const tiles = CONCERNS.filter((concern) => TILE_SLUGS.includes(concern.slug));
const others = CONCERNS.filter((concern) => !TILE_SLUGS.includes(concern.slug));

function ConcernTile({ concern }: { concern: Concern }) {
  return (
    <Link
      href={shopConcernHref(concern.slug)}
      className="group block outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <StoreImage
          src={concernPhotoPath(concern.slug)}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
        />
      </div>
      <p className="mt-3 font-heading text-[1.15rem] tracking-[-0.015em]">
        {concern.tileLabel}
      </p>
    </Link>
  );
}

export function ShopByConcern() {
  return (
    <Section>
      <div className="reveal">
        <SectionHeader
          eyebrow="Find what you need"
          title="Shop by concern"
          description="Pick what you want help with and see the products for it."
        />

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 lg:mt-12 lg:grid-cols-4 lg:gap-y-10">
          {tiles.map((concern) => (
            <li key={concern.slug}>
              <ConcernTile concern={concern} />
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="text-muted-foreground">More concerns</span>
          {others.map((concern) => (
            <Link
              key={concern.slug}
              href={shopConcernHref(concern.slug)}
              className="py-1 underline decoration-foreground/30 underline-offset-4 transition-colors duration-300 hover:decoration-foreground"
            >
              {concern.name}
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
