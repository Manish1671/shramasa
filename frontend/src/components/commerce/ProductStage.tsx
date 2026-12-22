import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { cn } from "@/lib/utils";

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
    <figure className={cn("m-0 rounded-4xl px-6 pt-7 sm:px-10 sm:pt-12", tint)}>
      <ProductPhotoFrame
        src={src}
        alt={alt}
        slug={slug}
        variant="stage"
        priority={priority}
        className="mx-auto max-w-[30rem] rounded-b-none"
      />
    </figure>
  );
}
