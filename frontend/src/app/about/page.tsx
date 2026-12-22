import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { Section } from "@/components/layout/Section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import ingredientsPhoto from "../../../public/concerns/dryness-dehydration.jpg";
import philosophyPhoto from "../../../public/concerns/dullness-glow.jpg";
import indiaPhoto from "../../../public/concerns/frizz-smoothness.jpg";
import heroPhoto from "../../../public/hero-shramasa.jpg";

export const metadata: Metadata = {
  title: "About",
  description:
    "Shramasa makes simple skin, hair and body care for everyday routines in India.",
};

const STORIES: Array<{
  id?: string;
  title: string;
  body: string;
  photo: StaticImageData;
  link: { href: string; label: string };
}> = [
  {
    title: "Care does not need to feel harsh",
    body: "Each product has a clear purpose, balanced actives and a finish that feels comfortable from the first use.",
    photo: philosophyPhoto,
    link: { href: "/shop?category=face-care", label: "Shop face care" },
  },
  {
    id: "ingredients",
    title: "Ingredients chosen for what they do",
    body: "From niacinamide and vitamin C to nourishing oils and modern UV filters. Every product page lists its key ingredients, and you can search the shop by ingredient.",
    photo: ingredientsPhoto,
    link: { href: "/shop?q=niacinamide", label: "See niacinamide products" },
  },
  {
    title: "Made for life in India",
    body: "Our range is built for real climates and real routines, with light textures, practical SPF and hair care for strength and softness.",
    photo: indiaPhoto,
    link: { href: "/shop?category=hair-care", label: "Shop hair care" },
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="grid bg-honey lg:grid-cols-[1fr_1.15fr] lg:items-stretch">
        <div className="self-center px-6 py-10 sm:px-8 sm:py-14 lg:py-24 lg:pr-14 lg:pl-[max(2.5rem,calc((100vw-80rem)/2))]">
          <h1 className="type-h2 text-balance">
            Simple care, made for every day
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-foreground/85 lg:text-lg lg:leading-8">
            Shramasa was created for people who want products that respect their
            skin and hair, textures that feel good, and routines simple enough
            to keep.
          </p>
        </div>
        <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[30rem]">
          <Image
            src={heroPhoto}
            alt="Shramasa face, hair and body care arranged on stone in warm sunlight"
            fill
            preload
            placeholder="blur"
            quality={90}
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-[70%_60%]"
          />
        </div>
      </section>

      <Section>
        <div className="space-y-14 sm:space-y-20 lg:space-y-28">
          {STORIES.map((story, index) => (
            <article
              key={story.title}
              id={story.id}
              className="grid scroll-mt-28 items-center gap-7 md:grid-cols-2 md:gap-12 lg:gap-24"
            >
              <div
                className={cn(
                  "product-frame-arch relative mx-auto aspect-[4/5] w-full max-w-[19rem] overflow-hidden md:max-w-[26rem]",
                  index % 2 === 1 && "md:order-2",
                )}
              >
                <Image
                  src={story.photo}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes="(min-width: 768px) 26rem, 19rem"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="type-h2 text-balance">{story.title}</h2>
                <p className="type-body mt-4 max-w-md">{story.body}</p>
                <Link href={story.link.href} className="link-quiet mt-4 py-2">
                  {story.link.label}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section className="bg-sage">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="type-h2 text-balance">Not sure where to start?</h2>
          <p className="mx-auto mt-3 max-w-md text-base leading-7 text-foreground/85">
            Build a routine for your face, hair or body, or ask us a question.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/#routines"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-13 px-8 text-base",
              )}
            >
              Build a routine
            </Link>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-13 px-8 text-base hover:bg-background",
              )}
            >
              Contact us
            </Link>
          </div>
        </div>
      </Section>
    </main>
  );
}
