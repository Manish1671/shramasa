import Link from "next/link";

import { AddToCartButton } from "@/components/commerce/AddToCartButton";
import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { WishlistToggleButton } from "@/components/commerce/WishlistToggleButton";
import { formatInr } from "@/lib/format";
import { productBenefit } from "@/lib/product-benefits";
import { productImagePath } from "@/lib/product-image";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
  wishlisted?: boolean;
  showDescription?: boolean;
};

export function ProductCard({
  product,
  wishlisted = false,
  showDescription = false,
}: ProductCardProps) {
  const imageAlt = product.images[0]?.altText ?? product.name;
  const imageSrc = productImagePath(product.slug);
  const outOfStock = product.stock <= 0;
  const note = outOfStock ? "Out of stock" : productBenefit(product.slug);
  const saving = Number(product.compareAtPrice ?? 0) - Number(product.price);

  return (
    <article className="group relative flex h-full min-h-0 flex-col">
      <Link
        href={`/shop/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="absolute inset-0 z-0 outline-none rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />

      <ProductPhotoFrame src={imageSrc} alt={imageAlt} slug={product.slug}>
        <div className="absolute right-2.5 bottom-2.5 z-10">
          <WishlistToggleButton
            productId={product.id}
            initialSaved={wishlisted}
            className="size-9 rounded-full bg-card/90 text-foreground/80 shadow-none hover:bg-card hover:text-foreground"
          />
        </div>
      </ProductPhotoFrame>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="type-h4">{product.name}</h3>
        {showDescription ? (
          <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {product.description}
          </p>
        ) : note ? (
          <p className="mt-1 text-sm leading-5 text-foreground/75">{note}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-lg font-medium tabular-nums">
            {formatInr(product.price)}
          </span>
          <div className="relative z-10">
            <AddToCartButton
              productId={product.id}
              disabled={outOfStock}
              label={outOfStock ? "Sold out" : "Add"}
              ariaLabel={
                outOfStock
                  ? `${product.name} is out of stock`
                  : `Add ${product.name} to cart`
              }
              size="lg"
              className="h-10 px-4 sm:px-6"
            />
          </div>
        </div>
        {product.compareAtPrice && saving > 0 ? (
          <p className="mt-1 flex flex-wrap gap-x-2 text-[0.8rem] tabular-nums">
            <span className="text-foreground/65 line-through">
              {formatInr(product.compareAtPrice)}
            </span>
            <span className="font-medium text-primary">
              Save {formatInr(saving)}
            </span>
          </p>
        ) : null}
      </div>
    </article>
  );
}
