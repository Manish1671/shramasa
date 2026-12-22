import Image from "next/image";

import { Section } from "@/components/layout/Section";

const pillars = [
  {
    title: "Ingredients with a job",
    body: "Every product is built around a few key ingredients, each chosen for what it does.",
  },
  {
    title: "Easy to keep up",
    body: "Simple steps for morning and night, so your routine is easy to stick to.",
  },
  {
    title: "Comfortable to use",
    body: "Light, comfortable textures that suit everyday wear.",
  },
];

export function ShramasaFormula() {
  return (
    <Section className="pt-0 sm:pt-0 lg:pt-0">
      <div className="rise grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className="product-frame-arch relative mx-auto aspect-[4/5] w-full max-w-[18rem] lg:max-w-[30rem] overflow-hidden bg-secondary">
          <Image
            src="/concerns/sun-protection.jpg"
            alt=""
            fill
            quality={90}
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-cover object-center"
          />
        </div>

        <div>
          <h2 className="type-h2 text-balance">Good care, kept simple</h2>
          <p className="type-body mt-5 max-w-xl">
            Skincare does not need to feel harsh to be useful. Each product has
            one clear purpose and is made for everyday use.
          </p>

          <div className="mt-8 border-t border-border">
            {pillars.map((pillar) => (
              <article
                key={pillar.title}
                className="border-b border-border py-5"
              >
                <h3 className="type-h3">{pillar.title}</h3>
                <p className="mt-2 max-w-lg text-[0.95rem] leading-7 text-muted-foreground">
                  {pillar.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
