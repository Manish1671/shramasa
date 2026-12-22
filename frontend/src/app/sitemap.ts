import type { MetadataRoute } from "next";

import { apiFetch } from "@/lib/api";
import { CATEGORY_COPY } from "@/lib/categories";
import { CONCERNS, shopCategoryHref, shopConcernHref } from "@/lib/concerns";
import { SITE_URL } from "@/lib/config";
import { productImagePath } from "@/lib/product-image";
import type { Product } from "@/lib/types";

// Read the live catalog per request so a build never depends on the API.
export const dynamic = "force-dynamic";

const STATIC_PATHS = ["/", "/shop", "/about", "/care", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    ...STATIC_PATHS,
    ...Object.keys(CATEGORY_COPY).map(shopCategoryHref),
    ...CONCERNS.map((concern) => shopConcernHref(concern.slug)),
  ];
  const pages = paths.map((path) => ({ url: `${SITE_URL}${path}` }));

  // Let an API failure surface as an error: crawlers retry and keep the last
  // sitemap, whereas a partial one would look like the products were removed.
  const products = await apiFetch<Product[]>("/products", {}, { auth: false });

  return [
    ...pages,
    ...products
      .filter((product) => product.isActive)
      .map((product) => ({
        url: `${SITE_URL}/shop/${product.slug}`,
        images: [`${SITE_URL}${productImagePath(product.slug)}`],
      })),
  ];
}
