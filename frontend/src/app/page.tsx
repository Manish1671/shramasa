import type { Metadata } from "next";

import { BestSellers } from "@/components/sections/BestSellers";
import { Categories } from "@/components/sections/Categories";
import { ConcernFinder } from "@/components/sections/ConcernFinder";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { RitualKits } from "@/components/sections/RitualKits";
import { ShramasaFormula } from "@/components/sections/ShramasaFormula";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: "Shramasa | Premium Skincare & Haircare" },
  description:
    "Skincare, haircare and body care for every day, with free delivery across India.",
};

export default function Home() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Shramasa",
          url: SITE_URL,
        }}
      />
      <Hero />
      <ConcernFinder />
      <BestSellers />
      <Categories />
      <RitualKits />
      <TrustStrip />
      <ShramasaFormula />
      <FinalCta />
    </main>
  );
}
