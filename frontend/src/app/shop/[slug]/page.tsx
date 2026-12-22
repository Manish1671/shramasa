import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, RotateCcw, Truck } from "lucide-react";

import { ProductCard } from "@/components/commerce/ProductCard";
import {
  ProductDetailSections,
  ProductQuestions,
  type ProductQuestion,
} from "@/components/commerce/ProductDetailSections";
import { ProductFacts } from "@/components/commerce/ProductFacts";
import { ProductPurchaseControls } from "@/components/commerce/ProductPurchaseControls";
import { ProductStage } from "@/components/commerce/ProductStage";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import { RoutineBuilder } from "@/components/commerce/RoutineBuilder";
import { JsonLd } from "@/components/seo/JsonLd";
import { apiFetch, getAccessToken } from "@/lib/api";
import { CATEGORY_COPY, categoryTint } from "@/lib/categories";
import { SITE_URL } from "@/lib/config";
import { CONCERNS, shopCategoryHref } from "@/lib/concerns";
import { formatInr } from "@/lib/format";
import { productBenefit } from "@/lib/product-benefits";
import { productImagePath } from "@/lib/product-image";
import { kitContents, routineForProduct } from "@/lib/routines";
import type { Product, Wishlist } from "@/lib/types";
import { cn } from "@/lib/utils";

type ProductDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const LOW_STOCK_THRESHOLD = 12;

const DELIVERY_FACTS = [
  { icon: Truck, title: "Free delivery", detail: "Anywhere in India" },
  { icon: Banknote, title: "Cash on delivery", detail: "Or pay online" },
  { icon: RotateCcw, title: "7-day returns", detail: "On unopened products" },
] as const;

const underline = "underline underline-offset-4";

/** Short versions of the shipping and returns policies on the care page. */
const QUESTIONS: ProductQuestion[] = [
  {
    question: "When will my order arrive?",
    answer: (
      <>
        We aim to pack and send orders within 1–2 business days. Delivery after
        that depends on your pincode and the courier. Delivery is free on every
        order within India.
      </>
    ),
  },
  {
    question: "How can I pay?",
    answer: (
      <>
        Pay online with Razorpay (cards, UPI or net banking), or choose cash on
        delivery at checkout.
      </>
    ),
  },
  {
    question: "Can I return it?",
    answer: (
      <>
        Unopened products in their original packaging can be returned within 7
        days of delivery. If something arrives damaged or incorrect, tell us and
        we will help. See{" "}
        <Link href="/care#returns" className={underline}>
          returns
        </Link>
        .
      </>
    ),
  },
  {
    question: "Is it right for sensitive skin?",
    answer: (
      <>
        Follow the directions on the pack and do a patch test first. If you are
        unsure about an ingredient,{" "}
        <Link href="/contact" className={underline}>
          write to us
        </Link>{" "}
        before you buy. We cannot give medical advice.
      </>
    ),
  },
];

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await apiFetch<Product>(
      `/products/${encodeURIComponent(slug)}`,
      {},
      { auth: false },
    );
    return {
      title: product.name,
      description: product.description.slice(0, 160),
      openGraph: {
        type: "website",
        siteName: "Shramasa",
        locale: "en_IN",
        url: `/shop/${product.slug}`,
        title: `${product.name} | Shramasa`,
        description: product.description.slice(0, 160),
        images: [{ url: productImagePath(product.slug), alt: product.name }],
      },
      twitter: {
        card: "summary",
        title: `${product.name} | Shramasa`,
        description: product.description.slice(0, 160),
        images: [productImagePath(product.slug)],
      },
    };
  } catch {
    return { title: "Product" };
  }
}

async function getProduct(slug: string): Promise<Product> {
  try {
    return await apiFetch<Product>(
      `/products/${encodeURIComponent(slug)}`,
      {},
      { auth: false },
    );
  } catch {
    notFound();
    throw new Error("Product not found");
  }
}

async function getRecommendations(): Promise<Product[]> {
  try {
    return await apiFetch<Product[]>("/products", {}, { auth: false });
  } catch {
    return [];
  }
}

async function isWishlisted(productId: string): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) {
    return false;
  }

  try {
    const wishlist = await apiFetch<Wishlist>("/wishlist");
    return wishlist.items.some((item) => item.productId === productId);
  } catch {
    return false;
  }
}

/** Other choices from the same category, leaving out what the page shows. */
function similarProducts(
  product: Product,
  catalog: Product[],
  shown: string[],
): Product[] {
  const others = catalog.filter(
    (item) =>
      item.isActive && item.id !== product.id && !shown.includes(item.slug),
  );
  const concerns = CONCERNS.filter((concern) =>
    concern.productSlugs.includes(product.slug),
  );
  const sharesConcern = (item: Product) =>
    concerns.some((concern) => concern.productSlugs.includes(item.slug));

  return [
    ...others.filter(sharesConcern),
    ...others.filter(
      (item) =>
        !sharesConcern(item) && item.category.slug === product.category.slug,
    ),
    ...others.filter(
      (item) =>
        !sharesConcern(item) && item.category.slug !== product.category.slug,
    ),
  ].slice(0, 4);
}

function productJsonLd(product: Product) {
  const url = `${SITE_URL}/shop/${product.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: `${SITE_URL}${productImagePath(product.slug)}`,
    sku: product.slug,
    category: product.category.name,
    brand: { "@type": "Brand", name: "Shramasa" },
    offers: {
      "@type": "Offer",
      url,
      price: product.price,
      priceCurrency: "INR",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
      },
    },
  };
}

function breadcrumbJsonLd(product: Product) {
  const crumbs = [
    ["Home", "/"],
    ["Shop", "/shop"],
    [product.category.name, shopCategoryHref(product.category.slug)],
    [product.name, `/shop/${product.slug}`],
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}

function stockLabel(stock: number): string {
  if (stock <= 0) {
    return "Currently unavailable";
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return `Only ${stock} left`;
  }
  return "In stock";
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { slug } = await params;
  const [product, products] = await Promise.all([
    getProduct(slug),
    getRecommendations(),
  ]);
  const wishlisted = await isWishlisted(product.id);
  const imageSrc = productImagePath(product.slug);
  const imageAlt = product.images[0]?.altText ?? product.name;
  const saving = Number(product.compareAtPrice ?? 0) - Number(product.price);
  const routine = routineForProduct(product.slug, products);
  const included = kitContents(product, products);
  const similar = similarProducts(product, products, [
    ...(routine?.items.map((item) => item.slug) ?? []),
    ...included.map((item) => item.slug),
  ]);
  const categoryName =
    CATEGORY_COPY[product.category.slug]?.title ?? product.category.name;
  const inStock = product.stock > 0;

  return (
    <main className="px-6 pt-4 pb-8 sm:px-8 sm:pb-10 lg:px-10 lg:pt-5">
      <JsonLd data={productJsonLd(product)} />
      <JsonLd data={breadcrumbJsonLd(product)} />
      <div className="mx-auto max-w-[80rem]">
        <nav
          aria-label="Breadcrumb"
          className="text-xs tracking-[0.08em] text-muted-foreground"
        >
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link
                href="/"
                className="inline-block py-2 transition-colors duration-300 hover:text-foreground"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">
              /
            </li>
            <li>
              <Link
                href="/shop"
                className="inline-block py-2 transition-colors duration-300 hover:text-foreground"
              >
                Shop
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">
              /
            </li>
            <li>
              <Link
                href={shopCategoryHref(product.category.slug)}
                className="inline-block py-2 transition-colors duration-300 hover:text-foreground"
              >
                {categoryName}
              </Link>
            </li>
            <li aria-hidden="true" className="text-border">
              /
            </li>
            <li className="text-foreground/70">{product.name}</li>
          </ol>
        </nav>

        <section className="mt-3 grid items-start gap-6 lg:mt-4 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          <div className="w-full min-w-0 lg:sticky lg:top-28">
            <ProductStage
              tint={categoryTint(product.category.slug)}
              src={imageSrc}
              alt={imageAlt}
              slug={product.slug}
              priority
            />
          </div>

          <div className="flex w-full min-w-0 flex-col lg:pt-1">
            <p className="eyebrow">{categoryName}</p>

            <h1 className="mt-2 font-heading text-[2.4rem] leading-[1.02] tracking-[-0.022em] text-balance sm:text-[3.1rem]">
              {product.name}
            </h1>

            <p className="mt-3 text-base leading-7 text-foreground/80">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-[1.9rem] leading-none font-medium tabular-nums">
                {formatInr(product.price)}
              </p>
              {saving > 0 ? (
                <>
                  <p className="text-base text-foreground/65 tabular-nums">
                    MRP{" "}
                    <span className="line-through">
                      {formatInr(product.compareAtPrice!)}
                    </span>
                  </p>
                  <p className="rounded-full bg-apricot px-3 py-1 text-sm font-medium tabular-nums">
                    Save {formatInr(saving)}
                  </p>
                </>
              ) : null}
            </div>

            <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 text-sm text-foreground/75">
              <span
                className={`size-2 rounded-full ${
                  inStock ? "bg-[#4c7a4f]" : "bg-muted-foreground/70"
                }`}
                aria-hidden="true"
              />
              {stockLabel(product.stock)}
              <span>Price includes all taxes</span>
            </p>

            <ProductPurchaseControls
              productId={product.id}
              productName={product.name}
              price={Number(product.price)}
              stock={product.stock}
              initialWishlisted={wishlisted}
            />

            <ul className="mt-6 grid grid-cols-3 gap-2 text-center">
              {DELIVERY_FACTS.map(({ icon: Icon, title, detail }) => (
                <li key={title}>
                  <Icon
                    className="mx-auto size-5"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm leading-5 font-medium">{title}</p>
                  <p className="text-[0.8rem] leading-5 text-foreground/75">
                    {detail}
                  </p>
                </li>
              ))}
            </ul>

            <ProductFacts product={product} />
          </div>
        </section>

        {included.length > 0 ? (
          <section className="mt-12 sm:mt-16" aria-labelledby="in-the-set">
            <h2 id="in-the-set" className="type-h2">
              In the set
            </h2>
            <ul
              className={cn(
                "mt-6 grid gap-3 sm:mt-8 lg:gap-5",
                included.length === 3
                  ? "md:grid-cols-3"
                  : "sm:grid-cols-2 lg:grid-cols-4",
              )}
            >
              {included.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/shop/${item.slug}`}
                    className={cn(
                      "group flex h-full items-center gap-4 rounded-3xl p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      categoryTint(item.category.slug),
                    )}
                  >
                    <span className="w-20 shrink-0">
                      <ProductThumb slug={item.slug} alt="" />
                    </span>
                    <span>
                      <span className="type-h4 block underline-offset-4 group-hover:underline">
                        {item.name}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-foreground/80">
                        {productBenefit(item.slug)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <ProductDetailSections
          ingredients={
            included.length > 0 ? null : product.ingredients?.trim() || null
          }
          isKit={included.length > 0}
          howToUse={product.howToUse?.trim() || null}
        />

        {routine ? (
          <section
            className="mt-12 grid gap-6 rounded-4xl bg-sage px-5 py-8 sm:mt-16 sm:px-10 sm:py-10"
            aria-labelledby="routine"
          >
            <div>
              <h2 id="routine" className="type-h2 text-balance">
                Where it fits in your routine
              </h2>
              <p className="mt-2 text-base leading-7 text-foreground/85">
                Untick anything you already have, then add the rest together.
              </p>
            </div>
            <RoutineBuilder
              routines={[routine]}
              currentSlug={product.slug}
              twoColumns
            />
          </section>
        ) : null}

        <ProductQuestions questions={QUESTIONS} />

        {similar.length > 0 ? (
          <section className="mt-12 sm:mt-16" aria-labelledby="similar">
            <h2 id="similar" className="type-h2">
              You may also like
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-8 sm:gap-x-8 lg:grid-cols-4">
              {similar.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
