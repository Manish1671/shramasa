import { RoutineBuilder } from "@/components/commerce/RoutineBuilder";
import { Section } from "@/components/layout/Section";
import { getCatalogForDisplay } from "@/lib/catalog";
import { mainRoutines, type Routine } from "@/lib/routines";

export async function RoutineSection() {
  let routines: Routine[] = [];

  try {
    routines = mainRoutines(await getCatalogForDisplay());
  } catch (error) {
    console.error("Routines could not load", error);
  }

  if (routines.length === 0) return null;

  return (
    <Section id="routines" className="scroll-mt-24 bg-sage">
      <div className="grid gap-7 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 className="type-h2 text-balance">Build a simple routine</h2>
          <p className="mt-3 max-w-md text-base leading-7 text-foreground/85 lg:mt-5 lg:text-lg">
            Pick face, hair or body. Untick anything you already have, then add
            the rest together.
          </p>
        </div>
        <RoutineBuilder routines={routines} />
      </div>
    </Section>
  );
}
