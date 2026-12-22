import Link from "next/link";
import type { ReactNode } from "react";

import { CONCERNS, shopConcernHref } from "@/lib/concerns";
import { productBenefit } from "@/lib/product-benefits";
import { productWhen } from "@/lib/routines";
import type { Product } from "@/lib/types";

/** The answers people look for first, taken from the product's own details. */
export function ProductFacts({ product }: { product: Product }) {
  const concerns = CONCERNS.filter((concern) =>
    concern.productSlugs.includes(product.slug),
  );
  const isKit = /^includes:/i.test(product.ingredients ?? "");
  const keyIngredients = isKit
    ? []
    : (product.ingredients ?? "")
        .replace(/\.\s*$/, "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3);

  const facts: Array<[string, ReactNode]> = [];
  const benefit = productBenefit(product.slug);
  const when = productWhen(product.slug);
  if (benefit) facts.push(["What it does", benefit]);
  if (when) facts.push(["When to use", when]);
  if (keyIngredients.length > 0) {
    facts.push(["Key ingredients", keyIngredients.join(", ")]);
  }
  if (concerns.length > 0) {
    facts.push([
      "Good for",
      <span key="concerns" className="-my-1 flex flex-wrap gap-2">
        {concerns.map((concern) => (
          <Link
            key={concern.slug}
            href={shopConcernHref(concern.slug)}
            className="flex min-h-9 items-center rounded-full bg-background px-4 text-sm transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
          >
            {concern.name}
          </Link>
        ))}
      </span>,
    ]);
  }

  if (facts.length === 0) return null;

  return (
    <dl className="mt-6 divide-y divide-foreground/12 rounded-3xl bg-honey px-6 py-2">
      {facts.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-1 py-3.5 sm:grid-cols-[8.5rem_1fr] sm:gap-4"
        >
          <dt className="text-sm text-foreground/75">{label}</dt>
          <dd className="text-[0.95rem] leading-6 font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
