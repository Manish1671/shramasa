import type { Metadata } from "next";
import { Suspense } from "react";

import { ShopCatalog } from "@/components/shop/ShopCatalog";
import { apiFetch, getAccessToken } from "@/lib/api";
import { CATEGORY_COPY } from "@/lib/categories";
import {
  getConcernBySlug,
  shopCategoryHref,
  shopConcernHref,
} from "@/lib/concerns";
import type { Product, Wishlist } from "@/lib/types";

type ShopPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const { concern, category, q } = await searchParams;

  // Same precedence as ShopCatalog: concern wins over category.
  const activeConcern =
    typeof concern === "string" ? getConcernBySlug(concern) : undefined;
  if (activeConcern) {
    return {
      title: /care$/i.test(activeConcern.name)
        ? activeConcern.name
        : `${activeConcern.name} Care`,
      description: activeConcern.description,
      alternates: { canonical: shopConcernHref(activeConcern.slug) },
    };
  }

  const categoryCopy =
    typeof category === "string" ? CATEGORY_COPY[category] : undefined;
  if (categoryCopy && typeof category === "string") {
    return {
      title: categoryCopy.title,
      description: categoryCopy.description,
      alternates: { canonical: shopCategoryHref(category) },
    };
  }

  return {
    title: typeof q === "string" && q.trim() ? `Search: ${q.trim()}` : "Shop",
    description:
      "Shop Shramasa skincare and haircare essentials — serums, cleansers, SPF, oils, and more.",
    alternates: { canonical: "/shop" },
  };
}

async function getProducts(): Promise<Product[]> {
  return apiFetch<Product[]>("/products", {}, { auth: false });
}

async function getWishlistProductIds(): Promise<string[]> {
  const token = await getAccessToken();
  if (!token) {
    return [];
  }

  try {
    const wishlist = await apiFetch<Wishlist>("/wishlist");
    return wishlist.items.map((item) => item.productId);
  } catch {
    return [];
  }
}

export default async function ShopPage() {
  const [allProducts, wishlistIds] = await Promise.all([
    getProducts(),
    getWishlistProductIds(),
  ]);
  const products = allProducts.filter((product) => product.isActive);

  return (
    <main className="px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[80rem]">
        <Suspense
          fallback={
            <p className="mt-4 text-sm text-muted-foreground">
              Loading products…
            </p>
          }
        >
          <ShopCatalog products={products} wishlistIds={wishlistIds} />
        </Suspense>
      </div>
    </main>
  );
}
