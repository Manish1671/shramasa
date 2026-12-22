import Link from "next/link";

import { Section } from "@/components/layout/Section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FinalCta() {
  return (
    <Section tone="honey">
      <div className="rise mx-auto max-w-2xl text-center">
        <h2 className="type-h2 text-balance">Ready to start your routine?</h2>
        <p className="type-body mx-auto mt-4 max-w-md">
          Browse everyday skin, hair and body care, delivered free across India.
        </p>

        <div className="mt-8">
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-14 px-9 text-base",
            )}
          >
            Shop all products
          </Link>
        </div>
      </div>
    </Section>
  );
}
