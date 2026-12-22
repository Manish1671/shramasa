import type { ReactNode } from "react";

import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { cn } from "@/lib/utils";

/**
 * The coloured panel behind a product's photo. On wide screens its height
 * follows the window, so the whole product is in view next to the buy button.
 */
export function StagePanel({
  tint,
  children,
}: {
  tint: string;
  children: ReactNode;
}) {
  return (
    <figure
      className={cn(
        "m-0 rounded-3xl px-[16%] pt-6 [--stage:clamp(22rem,100svh-13.5rem,33rem)] sm:rounded-4xl sm:px-8 sm:pt-8",
        tint,
      )}
    >
      {/* The photo is 4:5, so its width comes from the height that is left. */}
      <div className="mx-auto sm:max-w-[21rem] lg:max-w-[calc((var(--stage)-2rem)*0.8)]">
        {children}
      </div>
    </figure>
  );
}

type ProductStageProps = {
  src: string;
  alt: string;
  slug?: string;
  priority?: boolean;
  /** Background class for the panel around the photo. */
  tint?: string;
};

export function ProductStage({
  src,
  alt,
  slug,
  priority = false,
  tint = "bg-honey",
}: ProductStageProps) {
  return (
    <StagePanel tint={tint}>
      <ProductPhotoFrame
        src={src}
        alt={alt}
        slug={slug}
        variant="stage"
        priority={priority}
        className="rounded-b-none"
      />
    </StagePanel>
  );
}
