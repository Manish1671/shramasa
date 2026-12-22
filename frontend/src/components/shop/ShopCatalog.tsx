"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

import { ProductCard } from "@/components/commerce/ProductCard";
import { CATEGORY_COPY, categoryTint } from "@/lib/categories";
import {
  CONCERNS,
  concernPhotoPath,
  getConcernBySlug,
  getProductSlugsForConcern,
} from "@/lib/concerns";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORY_ORDER = [
  "face-care",
  "hair-care",
  "body-care",
  "lip-fragrance",
  "ritual-kits",
];

const CATEGORY_PHOTO: Record<string, string> = {
  "face-care": "dullness-glow",
  "hair-care": "frizz-smoothness",
  "body-care": "body-dryness",
};

const PRICE_RANGES = [
  { id: "low", label: "Under ₹400", min: 0, max: 399 },
  { id: "mid", label: "₹400 to ₹600", min: 400, max: 600 },
  { id: "high", label: "Over ₹600", min: 601, max: Infinity },
] as const;

function chipClass(active: boolean) {
  return cn(
    "flex h-10 shrink-0 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-foreground/20 hover:bg-secondary",
  );
}

function ProductGrid({
  products,
  wishlistIds,
}: {
  products: Product[];
  wishlistIds: Set<string>;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          wishlisted={wishlistIds.has(product.id)}
        />
      ))}
    </div>
  );
}

type ShopCatalogProps = {
  products: Product[];
  wishlistIds: string[];
};

/**
 * Shop filters are driven by the URL:
 * - /shop?concern=…
 * - /shop?category=…
 * Concern and category are mutually exclusive — never both.
 */
export function ShopCatalog({ products, wishlistIds }: ShopCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const concernParam = searchParams.get("concern")?.trim() ?? "";
  const categoryParam = searchParams.get("category")?.trim() ?? "";
  const queryParam = searchParams.get("q")?.trim() ?? "";

  // If a stale URL has both, concern wins for display/filtering.
  const concern = concernParam;
  const category = concern ? "" : categoryParam;

  const [search, setSearch] = useState(queryParam);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState("");
  const [sort, setSort] = useState("featured");
  // Phones and tablets only; the sidebar is always open on desktop.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [lastQuery, setLastQuery] = useState(queryParam);
  if (lastQuery !== queryParam) {
    setLastQuery(queryParam);
    setSearch(queryParam);
  }

  // Normalize illegal combined query strings.
  useEffect(() => {
    if (concernParam && categoryParam) {
      router.replace(`/shop?concern=${encodeURIComponent(concernParam)}`);
    }
  }, [concernParam, categoryParam, router]);

  const activeConcern = useMemo(() => getConcernBySlug(concern), [concern]);

  const concernSlugs = useMemo(
    () => getProductSlugsForConcern(concern),
    [concern],
  );

  const categories = useMemo(() => {
    const bySlug = new Map(
      products.map((product) => [product.category.slug, product.category.name]),
    );
    const rank = (slug: string) => {
      const index = CATEGORY_ORDER.indexOf(slug);
      return index === -1 ? CATEGORY_ORDER.length : index;
    };
    return [...bySlug]
      .map(([slug, name]) => ({
        slug,
        name: CATEGORY_COPY[slug]?.title ?? name,
      }))
      .sort((a, b) => rank(a.slug) - rank(b.slug));
  }, [products]);

  const filtered = useMemo(() => {
    let next = [...products];

    // Concern OR category — never intersect the two.
    if (concernSlugs) {
      const allowed = new Set(concernSlugs);
      next = next.filter((product) => allowed.has(product.slug));
    } else if (category) {
      next = next.filter((product) => product.category.slug === category);
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      next = next.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.ingredients?.toLowerCase().includes(query),
      );
    }

    if (inStockOnly) {
      next = next.filter((product) => product.stock > 0);
    }

    const range = PRICE_RANGES.find((item) => item.id === priceRange);
    if (range) {
      next = next.filter(
        (product) =>
          Number(product.price) >= range.min &&
          Number(product.price) <= range.max,
      );
    }

    next.sort((a, b) => {
      if (sort === "price-low") {
        return Number(a.price) - Number(b.price);
      }
      if (sort === "price-high") {
        return Number(b.price) - Number(a.price);
      }
      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

    return next;
  }, [products, search, category, inStockOnly, priceRange, sort, concernSlugs]);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  function replaceShopQuery(next: { concern?: string; category?: string }) {
    const params = new URLSearchParams();
    if (next.concern) {
      params.set("concern", next.concern);
    } else if (next.category) {
      params.set("category", next.category);
    }
    const query = params.toString();
    router.replace(query ? `/shop?${query}` : "/shop");
  }

  function selectCategory(nextCategory: string) {
    setFiltersOpen(false);
    // Selecting a category (or All) always clears concern.
    replaceShopQuery({
      category: nextCategory || undefined,
    });
  }

  function selectConcern(nextConcern: string) {
    setFiltersOpen(false);
    replaceShopQuery({ concern: nextConcern || undefined });
  }

  function clearFilters() {
    setSearch("");
    setInStockOnly(false);
    setPriceRange("");
    replaceShopQuery({});
  }

  const activeFilterCount =
    (category || concern ? 1 : 0) +
    (search.trim() ? 1 : 0) +
    (priceRange ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const collectionCopy = category ? CATEGORY_COPY[category] : undefined;
  const headerPhoto = activeConcern?.slug ?? CATEGORY_PHOTO[category];
  const countLabel = `${filtered.length} ${
    filtered.length === 1 ? "product" : "products"
  }`;

  // The full shop is easier to scan in sections than as one long list.
  const groups =
    sort === "featured" && activeFilterCount === 0
      ? categories.map((item) => ({
          ...item,
          products: filtered.filter(
            (product) => product.category.slug === item.slug,
          ),
        }))
      : null;

  return (
    <div>
      <header
        className={cn(
          "flex items-stretch justify-between gap-4 overflow-hidden rounded-3xl",
          categoryTint(category),
        )}
      >
        <div className="max-w-2xl px-6 py-6 sm:px-10 sm:py-10 [&_.type-body]:text-foreground/80">
          <h1 className="type-h2">
            {activeConcern?.name ??
              collectionCopy?.title ??
              (search.trim() ? "Search" : "All products")}
          </h1>
          <p className="type-body mt-2">
            {activeConcern?.description ??
              collectionCopy?.description ??
              (search.trim()
                ? `${filtered.length} ${filtered.length === 1 ? "result" : "results"} for “${search.trim()}”`
                : "Skin, hair and body care for every day.")}
          </p>
        </div>
        {headerPhoto ? (
          <div className="relative w-28 shrink-0 sm:w-64 lg:w-[26rem]">
            <Image
              src={concernPhotoPath(headerPhoto)}
              alt=""
              fill
              preload
              sizes="(min-width: 1024px) 26rem, (min-width: 640px) 16rem, 7rem"
              className="object-cover"
            />
          </div>
        ) : null}
      </header>

      <div className="sticky top-[4.5rem] z-30 -mx-6 border-b border-border bg-background sm:-mx-8 lg:hidden">
        <div
          className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-6 py-3 sm:px-8"
          role="group"
          aria-label="Categories"
        >
          <button
            type="button"
            aria-pressed={!category && !concern}
            onClick={() => selectCategory("")}
            className={chipClass(!category && !concern)}
          >
            All
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={category === item.slug}
              onClick={() => selectCategory(item.slug)}
              className={chipClass(category === item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 pt-4 lg:grid-cols-[15rem_1fr] lg:gap-12 lg:pt-10">
        <div className="flex gap-3 lg:hidden">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="shop-filters"
            onClick={() => setFiltersOpen((value) => !value)}
            className="flex h-11 flex-1 items-center justify-center gap-2.5 rounded-full border border-foreground/25 text-sm transition-colors duration-300 hover:bg-secondary"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            {filtersOpen ? "Hide filters" : "Filter"}
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : null}
          </button>
          <SortSelect value={sort} onChange={setSort} className="flex-1" />
        </div>

        <aside
          id="shop-filters"
          className={cn(
            "h-fit space-y-7 rounded-3xl bg-secondary p-6 lg:sticky lg:top-28 lg:block lg:max-h-[calc(100svh-8.5rem)] lg:overflow-y-auto lg:rounded-none lg:bg-transparent lg:p-0 lg:pr-2",
            !filtersOpen && "hidden",
          )}
          aria-label="Product filters"
        >
          <div className="relative">
            <label htmlFor="shop-search" className="sr-only">
              Search products or ingredients
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-foreground/60"
              aria-hidden="true"
            />
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Product or ingredient"
              className="h-11 w-full rounded-full border border-foreground/25 bg-background pr-3 pl-10 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground lg:text-sm"
            />
          </div>

          <fieldset className="hidden lg:block">
            <legend className="font-medium">Category</legend>
            <div className="mt-2 flex flex-col">
              {[{ slug: "", name: "All products" }, ...categories].map(
                (item) => {
                  const active = category === item.slug && !concern;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectCategory(item.slug)}
                      className={cn(
                        "py-2 text-left text-[0.95rem] underline-offset-[6px] transition-colors duration-300",
                        active
                          ? "font-medium underline"
                          : "text-foreground/75 hover:text-foreground",
                      )}
                    >
                      {item.name}
                    </button>
                  );
                },
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-medium">Help with</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {CONCERNS.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={concern === item.slug}
                  onClick={() =>
                    selectConcern(concern === item.slug ? "" : item.slug)
                  }
                  className={cn(
                    chipClass(concern === item.slug),
                    "lg:h-9 lg:px-3",
                  )}
                >
                  {item.tileLabel}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-medium">Price</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  aria-pressed={priceRange === range.id}
                  onClick={() =>
                    setPriceRange((current) =>
                      current === range.id ? "" : range.id,
                    )
                  }
                  className={cn(
                    chipClass(priceRange === range.id),
                    "lg:h-9 lg:px-3",
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.95rem]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) => setInStockOnly(event.target.checked)}
              className="size-5 accent-primary"
            />
            In stock only
          </label>

          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={clearFilters}
              className="link-quiet py-1"
            >
              Clear all
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="h-12 w-full rounded-full bg-primary text-base font-medium text-primary-foreground lg:hidden"
          >
            Show {countLabel}
          </button>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-4 lg:mb-8">
            <p className="text-sm text-foreground/75" aria-live="polite">
              {countLabel}
            </p>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="link-quiet py-1 text-sm lg:hidden"
              >
                Clear all
              </button>
            ) : null}
            <SortSelect
              value={sort}
              onChange={setSort}
              className="hidden lg:flex"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-secondary px-6 py-16 text-center">
              <h2 className="type-h3">No products found</h2>
              <p className="mt-3 text-base text-foreground/75">
                Try a different word or clear your filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 h-12 rounded-full bg-primary px-7 text-base font-medium text-primary-foreground"
              >
                Show all products
              </button>
            </div>
          ) : groups ? (
            <div className="space-y-14 lg:space-y-20">
              {groups.map((group) => (
                <section
                  key={group.slug}
                  aria-labelledby={`group-${group.slug}`}
                >
                  <div
                    className={cn(
                      "mb-6 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 lg:mb-8 lg:px-7",
                      categoryTint(group.slug),
                    )}
                  >
                    <div>
                      <h2 id={`group-${group.slug}`} className="type-h3">
                        {group.name}
                      </h2>
                      <p className="mt-0.5 text-sm leading-5 text-foreground/80">
                        {CATEGORY_COPY[group.slug]?.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium tabular-nums">
                      {group.products.length}
                      <span className="sr-only"> products</span>
                    </span>
                  </div>
                  <ProductGrid
                    products={group.products}
                    wishlistIds={wishlistSet}
                  />
                </section>
              ))}
            </div>
          ) : (
            <ProductGrid products={filtered} wishlistIds={wishlistSet} />
          )}
        </section>
      </div>
    </div>
  );
}

function SortSelect({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex items-center", className)}>
      <span className="sr-only">Sort products</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-full border border-foreground/25 bg-background px-4 text-base outline-none transition-colors focus-visible:border-foreground sm:text-sm"
      >
        <option value="featured">Sort: Featured</option>
        <option value="newest">Newest</option>
        <option value="price-low">Price: low to high</option>
        <option value="price-high">Price: high to low</option>
        <option value="name">Name: A to Z</option>
      </select>
    </label>
  );
}
