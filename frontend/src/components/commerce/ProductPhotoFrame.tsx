import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";

import { productImageOrientation, productImageSize } from "@/lib/product-image";
import { cn } from "@/lib/utils";

type ProductPhotoFrameProps = {
  src: string;
  alt: string;
  slug?: string;
  variant?: "card" | "stage" | "thumb";
  priority?: boolean;
  className?: string;
  children?: ReactNode;
};

const SIZES = {
  card: "(min-width: 1024px) 300px, 45vw",
  stage: "(min-width: 1024px) 400px, (min-width: 640px) 336px, 75vw",
  thumb: "112px",
} as const;

/** Cards and the product page share one 4:5 frame. */
const FRAME_RATIO = 4 / 5;
/** Share of the frame's height the photo takes; the rest is room above it. */
const PHOTO_HEIGHT = 0.95;
/** Kit photos show a wide box, whose corners need to clear the arch. */
const KIT_PHOTO_HEIGHT = 0.84;
/** The tallest photos are half empty wall and floor, so trim them this far. */
const NARROWEST = 0.55;

/**
 * Keeps the whole product in view at its true proportions. The photo stands on
 * the bottom of the frame, and soft mirrored copies carry its own background out
 * to the sides, so no photo has to be zoomed in and cropped to fill the width.
 */
export function ProductPhotoFrame({
  src,
  alt,
  slug,
  variant = "card",
  priority = false,
  className,
  children,
}: ProductPhotoFrameProps) {
  const landscape = slug
    ? productImageOrientation(slug) === "landscape"
    : false;
  const fit = variant === "thumb" ? "contain" : landscape ? "wide" : "tall";

  // This source has a white line down its left edge; every copy crops it out.
  const whiteEdge = slug === "barrier-repair-kit";

  let photoStyle;
  let backdrop: CSSProperties[] = [];
  if (fit === "tall") {
    const size = productImageSize(slug ?? "");
    const ratio = Math.max(
      NARROWEST,
      (size.width / size.height) * (whiteEdge ? 0.95 : 1),
    );
    const height = ratio > 0.8 ? KIT_PHOTO_HEIGHT : PHOTO_HEIGHT;
    const width = Math.min(1, (ratio * height) / FRAME_RATIO) * 100;
    const left = (100 - width) / 2;
    const box = {
      width: `${width}%`,
      height: `${height * 100}%`,
      objectPosition: whiteEdge ? "right" : "center",
    };
    // next/image fixes a `fill` photo's width and height at 100%, so cap them.
    photoStyle = {
      maxWidth: box.width,
      maxHeight: box.height,
      objectPosition: box.objectPosition,
      top: "auto",
      right: "auto",
      left: `${left}%`,
    };
    // The photo itself sits between its two mirror images, so they join up.
    backdrop = [left - width, left, left + width].map((x) => ({
      ...box,
      left: `${x}%`,
      transform: x === left ? undefined : "scaleX(-1)",
    }));
  } else if (whiteEdge) {
    photoStyle = {
      objectFit: "cover",
      scale: 1.07,
      transformOrigin: "right",
    } as const;
  }

  return (
    <div
      className={cn(
        "product-frame",
        variant === "thumb" ? "product-frame-thumb" : "product-frame-arch",
        className,
      )}
      data-fit={fit}
    >
      {/* Blurred to a wash of colour, so a tiny source is enough. */}
      <Image
        src={src}
        alt=""
        aria-hidden="true"
        width={64}
        height={64}
        className="product-frame__atmosphere"
      />
      {backdrop.length > 0 ? (
        <div className="product-frame__backdrop" aria-hidden="true">
          {backdrop.map((style) => (
            <Image
              key={style.left}
              src={src}
              alt=""
              width={128}
              height={128}
              style={style}
            />
          ))}
        </div>
      ) : null}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={SIZES[variant]}
        quality={90}
        preload={priority}
        className="product-frame__photo"
        style={photoStyle}
      />
      {children}
    </div>
  );
}
