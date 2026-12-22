"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { addManyToCartAction } from "@/app/commerce/actions";
import { announceAddedToCart } from "@/components/commerce/CartToast";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/format";
import type { Routine } from "@/lib/routines";
import { cn } from "@/lib/utils";

type RoutineBuilderProps = {
  routines: Routine[];
  /** The product whose page this is on, marked in the list. */
  currentSlug?: string;
  /** Lays the steps side by side on wide screens. */
  twoColumns?: boolean;
};

/** Steps of a routine, each of which can be left out before adding them all. */
export function RoutineBuilder({
  routines,
  currentSlug,
  twoColumns = false,
}: RoutineBuilderProps) {
  const router = useRouter();
  const [activeId, setActiveId] = useState(routines[0]?.id);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const routine = routines.find((item) => item.id === activeId) ?? routines[0];
  if (!routine) return null;

  const chosen = routine.items.filter(
    (item) => item.inStock && !skipped.includes(item.slug),
  );
  const total = chosen.reduce((sum, item) => sum + item.price, 0);
  const count = `${chosen.length} ${chosen.length === 1 ? "product" : "products"}`;

  function addAll() {
    setError(null);
    startTransition(async () => {
      const result = await addManyToCartAction(chosen.map((item) => item.id));
      if (!result.ok) {
        if (result.error?.includes("sign in")) {
          router.push(
            `/login?next=${encodeURIComponent(window.location.pathname)}`,
          );
          return;
        }
        setError(result.error);
        router.refresh();
        return;
      }
      announceAddedToCart(`${count} added`);
      router.refresh();
    });
  }

  return (
    <div>
      {routines.length > 1 ? (
        <div className="mb-4 flex gap-2" role="group" aria-label="Routine">
          {routines.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === routine.id}
              onClick={() => {
                setActiveId(item.id);
                setError(null);
              }}
              className={cn(
                "h-11 rounded-full px-6 text-[0.95rem] font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                item.id === routine.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-background hover:bg-card",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      <ol
        className={cn(
          "grid grid-cols-1 gap-2.5",
          twoColumns && "lg:grid-cols-2",
        )}
      >
        {routine.items.map((item, index) => {
          const included = item.inStock && !skipped.includes(item.slug);
          return (
            <li
              key={item.slug}
              className={cn(
                "flex items-center gap-3 rounded-2xl bg-background p-2.5 pr-4 transition-opacity duration-300 sm:gap-4",
                !included && "opacity-60",
              )}
            >
              <div className="w-16 shrink-0 sm:w-[4.5rem]">
                <ProductThumb slug={item.slug} alt="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[0.8rem] text-foreground/75">
                  {index + 1}. {item.step}
                </p>
                {item.slug === currentSlug ? (
                  <p className="font-heading text-lg leading-tight font-medium">
                    {item.name}
                  </p>
                ) : (
                  <Link
                    href={`/shop/${item.slug}`}
                    className="block font-heading text-lg leading-tight font-medium underline-offset-4 hover:underline"
                  >
                    {item.name}
                  </Link>
                )}
                {item.when ? (
                  <p className="mt-0.5 text-[0.8rem] leading-5 text-foreground/75">
                    {item.when}
                  </p>
                ) : null}
              </div>
              <span className="text-sm font-medium tabular-nums">
                {item.inStock ? formatInr(item.price) : "Sold out"}
              </span>
              <label className="-m-2 flex size-10 shrink-0 cursor-pointer items-center justify-center">
                <span className="sr-only">Include {item.name}</span>
                <input
                  type="checkbox"
                  checked={included}
                  disabled={!item.inStock}
                  onChange={() =>
                    setSkipped((current) =>
                      current.includes(item.slug)
                        ? current.filter((slug) => slug !== item.slug)
                        : [...current, item.slug],
                    )
                  }
                  className="size-5 accent-primary"
                />
              </label>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p>
          <span className="block text-2xl font-medium tabular-nums">
            {formatInr(total)}
          </span>
          <span className="text-sm text-foreground/75">{count}</span>
        </p>
        <Button
          type="button"
          size="lg"
          className="h-12 px-7 text-base"
          disabled={pending || chosen.length === 0}
          onClick={addAll}
        >
          {pending ? "Adding..." : "Add routine"}
        </Button>
      </div>
      {error ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
