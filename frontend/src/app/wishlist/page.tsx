import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";

import { AddToCartButton } from "@/components/commerce/AddToCartButton";
import { ProductPhotoFrame } from "@/components/commerce/ProductPhotoFrame";
import { WishlistToggleButton } from "@/components/commerce/WishlistToggleButton";
import { buttonVariants } from "@/components/ui/button";
import { ApiError, apiFetch, getAccessToken } from "@/lib/api";
import { formatInr } from "@/lib/format";
import { productBenefit } from "@/lib/product-benefits";
import { productImagePath } from "@/lib/product-image";
import type { Wishlist } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const token = await getAccessToken();

  if (!token) {
    redirect("/login?next=/wishlist");
  }

  let wishlist: Wishlist | null = null;
  let errorMessage: string | null = null;

  try {
    wishlist = await apiFetch<Wishlist>("/wishlist");
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "Unable to load your wishlist.";
  }

  if (errorMessage || !wishlist) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-md text-center">
          <h1 className="type-h3">Wishlist unavailable</h1>
          <p className="type-body mt-4">
            {errorMessage ?? "Unable to load your wishlist."}
          </p>
        </div>
      </main>
    );
  }

  if (wishlist.items.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-honey">
            <Heart
              className="size-6 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <p className="eyebrow mt-8">Wishlist</p>
          <h1 className="type-h3 mt-3">Your wishlist is empty</h1>
          <p className="type-body mt-4">
            Save the products you like and come back to them anytime.
          </p>
          <Link
            href="/shop"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-9 h-12 px-9 text-base",
            )}
          >
            Explore the shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="px-6 py-8 sm:px-8 sm:py-12 lg:px-10">
      <div className="mx-auto max-w-[80rem]">
        <div className="border-b border-border pb-6">
          <h1 className="type-h2">Wishlist</h1>
          <p className="type-body mt-2">
            {wishlist.itemCount} saved{" "}
            {wishlist.itemCount === 1 ? "product" : "products"}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.items.map((item) => (
            <article
              key={item.id}
              className="group relative flex h-full flex-col"
            >
              <Link
                href={`/shop/${item.product.slug}`}
                className="absolute inset-0 z-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label={`View ${item.product.name}`}
              />

              <ProductPhotoFrame
                src={productImagePath(item.product.slug)}
                alt={item.product.images[0]?.altText ?? item.product.name}
                slug={item.product.slug}
              >
                <div className="absolute right-2.5 bottom-2.5 z-10">
                  <WishlistToggleButton
                    productId={item.productId}
                    initialSaved
                    className="size-8 rounded-full bg-background/75 text-foreground/80 shadow-none hover:bg-background/70 hover:text-foreground"
                  />
                </div>
              </ProductPhotoFrame>

              <div className="mt-5 flex flex-1 flex-col">
                <h2 className="type-h4 decoration-foreground/30 underline-offset-[6px] group-hover:underline">
                  {item.product.name}
                </h2>
                <p className="mt-1 text-sm leading-5 text-foreground/75">
                  {productBenefit(item.product.slug)}
                </p>
                <div className="mt-auto flex items-baseline justify-between gap-3 pt-5">
                  <span className="text-lg font-medium tabular-nums">
                    {formatInr(item.product.price)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.product.stock > 0 ? "In stock" : "Out of stock"}
                  </span>
                </div>
                <div className="relative z-10 mt-5">
                  <AddToCartButton
                    productId={item.productId}
                    disabled={item.product.stock <= 0}
                    className="h-11 text-base"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
