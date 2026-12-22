import Image from "next/image";
import Link from "next/link";

import { CONCERNS, concernPhotoPath, shopConcernHref } from "@/lib/concerns";

/** The eight broadest concerns; the rest are linked under the categories. */
const TILES = [
  ["pigmentation-dark-spots", "Uneven tone"],
  ["acne-breakouts", "Acne"],
  ["dullness-glow", "Glow"],
  ["dryness-dehydration", "Dryness"],
  ["hair-fall-weakness", "Hair fall"],
  ["dandruff-scalp-care", "Scalp"],
  ["frizz-smoothness", "Frizz"],
  ["body-dryness", "Body"],
] as const;

export const OTHER_CONCERNS = CONCERNS.filter(
  (concern) => !TILES.some(([slug]) => slug === concern.slug),
);

/** Sits over the bottom edge of the banner, so faces show on the first screen. */
export function ConcernFinder() {
  return (
    <section
      aria-labelledby="concern-finder"
      className="relative z-20 -mt-7 lg:-mt-14 lg:px-10"
    >
      <div className="mx-auto grid max-w-[80rem] gap-4 rounded-t-[1.75rem] bg-background pt-6 lg:grid-cols-[11rem_1fr] lg:items-center lg:gap-6 xl:grid-cols-[13rem_1fr] xl:gap-8 lg:rounded-[1.75rem] lg:px-9 lg:py-7 lg:shadow-[0_18px_50px_#4a2f0a1f]">
        <h2
          id="concern-finder"
          className="px-6 text-[1.85rem] leading-[1.05] sm:px-8 lg:px-0 lg:text-[2.1rem]"
        >
          What do you want help with?
        </h2>
        <ul className="flex snap-x scroll-px-6 [scrollbar-width:none] gap-4 overflow-x-auto px-6 py-1 sm:scroll-px-8 sm:px-8 md:justify-between lg:gap-1.5 lg:px-0">
          {TILES.map(([slug, label]) => (
            <li key={slug} className="shrink-0 snap-start">
              <Link
                href={shopConcernHref(slug)}
                className="group block rounded-2xl text-center text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="mx-auto mb-2 block size-[4.9rem] overflow-hidden lg:size-[4.25rem] rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-background transition-shadow duration-300 group-hover:ring-apricot xl:size-[5.5rem]">
                  <Image
                    src={concernPhotoPath(slug)}
                    alt=""
                    width={176}
                    height={176}
                    sizes="88px"
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transform-none"
                  />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
