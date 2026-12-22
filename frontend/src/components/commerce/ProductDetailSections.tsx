import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

function formatHowToSteps(content: string): string[] {
  const sentences = content
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((part) => part.trim())
    .filter(Boolean);

  return sentences.length > 1 ? sentences : [content];
}

function formatIngredientItems(content: string): string[] | null {
  const trimmed = content.trim();
  if (!trimmed || /^includes:/i.test(trimmed)) {
    return null;
  }

  const parts = trimmed
    .split(",")
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter(Boolean);

  if (parts.length < 2 || parts.some((part) => part.length > 80)) {
    return null;
  }

  return parts;
}

function MissingCopy({ label }: { label: string }) {
  return (
    <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
      {label}{" "}
      <Link href="/contact" className="underline underline-offset-4">
        Contact us
      </Link>{" "}
      if you need details before you buy. The on-pack list is the full
      composition.
    </p>
  );
}

export type ProductQuestion = { question: string; answer: ReactNode };

export function ProductDetailSections({
  ingredients,
  isKit = false,
  howToUse,
}: {
  ingredients: string | null;
  /** Kits list their products instead of ingredients. */
  isKit?: boolean;
  howToUse: string | null;
}) {
  const ingredientItems = ingredients
    ? formatIngredientItems(ingredients)
    : null;
  const howToSteps = howToUse ? formatHowToSteps(howToUse) : [];

  return (
    <section
      className={cn(
        "mt-12 grid gap-4 sm:mt-16 lg:gap-6",
        !isKit && "lg:grid-cols-2",
      )}
      aria-label="Product details"
    >
      {isKit ? null : (
        <article className="rounded-3xl bg-secondary px-6 py-7 sm:px-8 sm:py-8">
          <h2 className="type-h3">What&apos;s inside</h2>
          {ingredients ? (
            <>
              {ingredientItems ? (
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {ingredientItems.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-background px-5 py-2.5 text-[0.95rem] leading-6 first-letter:uppercase"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-[0.95rem] leading-7">{ingredients}</p>
              )}
              <p className="mt-6 max-w-lg text-sm leading-6 text-foreground/75">
                These are the key ingredients. The full list is on the pack.
              </p>
            </>
          ) : (
            <MissingCopy label="The key-ingredient list for this product is being completed." />
          )}
        </article>
      )}

      <article className="rounded-3xl bg-apricot/55 px-6 py-7 sm:px-8 sm:py-8">
        <h2 className="type-h3">How to use</h2>
        {howToUse ? (
          <ol className="mt-5 max-w-2xl space-y-4">
            {howToSteps.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-4 text-[0.95rem] leading-7"
              >
                {howToSteps.length > 1 ? (
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground tabular-nums"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                ) : null}
                <span>{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <MissingCopy label="Usage notes for this product are being completed." />
        )}
      </article>
    </section>
  );
}

export function ProductQuestions({
  questions,
}: {
  questions: ProductQuestion[];
}) {
  return (
    <section
      className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-[1fr_1.9fr] lg:gap-14"
      aria-labelledby="questions"
    >
      <h2 id="questions" className="type-h2">
        Questions
      </h2>
      <div className="border-t border-border">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group border-b border-border">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium transition-opacity duration-300 hover:opacity-70 [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            <p className="max-w-2xl pr-8 pb-5 text-[0.95rem] leading-7 text-foreground/80">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
