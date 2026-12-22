"use client";

import { ProductCard } from "@/components/commerce/ProductCard";
import { ProductThumb } from "@/components/commerce/ProductThumb";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useState, useTransition } from "react";

import {
  clearCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "@/app/commerce/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatInr } from "@/lib/format";
import { productBenefit } from "@/lib/product-benefits";
import type { Cart, Product } from "@/lib/types";

type CartViewProps = {
  initialCart: Cart;
  /** Products that complete the routine already in the cart. */
  suggestions: Product[];
};

export function CartView({ initialCart, suggestions }: CartViewProps) {
  const router = useRouter();
  const [cart, setCart] = useState(initialCart);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Adding a suggestion refreshes the page with a newer cart.
  const [seenCart, setSeenCart] = useState(initialCart);
  if (seenCart !== initialCart) {
    setSeenCart(initialCart);
    setCart(initialCart);
  }

  const saved = cart.items.reduce((sum, item) => {
    const each =
      Number(item.product.compareAtPrice ?? 0) - Number(item.product.price);
    return each > 0 ? sum + each * item.quantity : sum;
  }, 0);

  function run(
    action: () => Promise<{
      ok: boolean;
      error: string | null;
      data: Cart | null;
    }>,
  ) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok || !result.data) {
        setError(result.error);
        return;
      }
      setCart(result.data);
      router.refresh();
    });
  }

  if (cart.items.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-honey">
            <ShoppingBag
              className="size-9 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <h1 className="type-h3 mt-8">Your cart is empty</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Find skin, hair and body care for every day.
          </p>
          <Link
            href="/shop"
            className={buttonVariants({ size: "lg", className: "mt-8" })}
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
      <div className="mx-auto max-w-[80rem]">
        <div className="flex items-end justify-between gap-4">
          <h1 className="type-h2">Your cart</h1>
          <Button
            type="button"
            variant="ghost"
            className="h-10 px-3 text-foreground/75"
            disabled={pending}
            onClick={() => run(() => clearCartAction())}
          >
            Clear cart
          </Button>
        </div>

        {error ? (
          <p className="mt-6 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-6 grid items-start gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
          <section aria-labelledby="cart-items-heading">
            <h2 id="cart-items-heading" className="sr-only">
              Cart items
            </h2>
            <ul className="space-y-3">
              {cart.items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-4 rounded-3xl bg-card p-3 pr-4 sm:gap-6 sm:p-4 sm:pr-6"
                >
                  <Link
                    href={`/shop/${item.product.slug}`}
                    className="w-20 shrink-0 min-[360px]:w-24 sm:w-28"
                  >
                    <ProductThumb
                      slug={item.product.slug}
                      alt={item.product.images[0]?.altText ?? item.product.name}
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <h3 className="type-h4 min-w-0">
                        <Link
                          href={`/shop/${item.product.slug}`}
                          className="underline-offset-[5px] hover:underline"
                        >
                          {item.product.name}
                        </Link>
                      </h3>
                      <p className="shrink-0 pt-0.5 text-base font-medium tabular-nums">
                        {formatInr(item.lineTotal)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-sm leading-5 text-foreground/75">
                      {productBenefit(item.product.slug)}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-3">
                      <div
                        className="flex items-center rounded-full border border-foreground/25"
                        role="group"
                        aria-label={`Quantity for ${item.product.name}`}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-10"
                          disabled={pending || item.quantity <= 1}
                          aria-label={`Decrease ${item.product.name} quantity`}
                          onClick={() =>
                            run(() =>
                              updateCartItemAction(
                                item.productId,
                                item.quantity - 1,
                              ),
                            )
                          }
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </Button>
                        <span className="w-6 text-center text-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-10"
                          disabled={
                            pending || item.quantity >= item.product.stock
                          }
                          aria-label={`Increase ${item.product.name} quantity`}
                          onClick={() =>
                            run(() =>
                              updateCartItemAction(
                                item.productId,
                                item.quantity + 1,
                              ),
                            )
                          }
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-10 px-2 text-foreground/75"
                        aria-label={`Remove ${item.product.name}`}
                        disabled={pending}
                        onClick={() =>
                          run(() => removeCartItemAction(item.productId))
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside
            className="lg:sticky lg:top-28"
            aria-labelledby="order-summary"
          >
            <div className="rounded-3xl bg-honey p-6 sm:p-8">
              <h2 id="order-summary" className="type-h3">
                Order summary
              </h2>
              <dl className="mt-5 space-y-3 text-[0.95rem]">
                <div className="flex justify-between">
                  <dt className="text-foreground/75">
                    Subtotal ({cart.itemCount}{" "}
                    {cart.itemCount === 1 ? "item" : "items"})
                  </dt>
                  <dd className="tabular-nums">{formatInr(cart.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-foreground/75">Delivery</dt>
                  <dd>
                    {Number(cart.shipping) === 0
                      ? "Free"
                      : formatInr(cart.shipping)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-foreground/15 pt-4 font-medium">
                  <dt>Total</dt>
                  <dd className="text-2xl tabular-nums">
                    {formatInr(cart.total)}
                  </dd>
                </div>
              </dl>
              {saved > 0 ? (
                <p className="mt-4 rounded-2xl bg-apricot px-4 py-2.5 text-sm font-medium">
                  You save {formatInr(saved)} on MRP
                </p>
              ) : null}

              <Link
                href="/checkout"
                className={buttonVariants({
                  size: "lg",
                  className: "mt-5 hidden h-13 w-full text-base lg:flex",
                })}
              >
                Go to checkout
              </Link>
              <p className="mt-4 text-sm leading-6 text-foreground/75">
                Pay online or in cash on delivery. Unopened products can be
                returned within 7 days.
              </p>
            </div>
          </aside>
        </div>

        {suggestions.length > 0 ? (
          <section className="mt-14 sm:mt-20" aria-labelledby="goes-well">
            <h2 id="goes-well" className="type-h2">
              Complete your routine
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-8 sm:gap-x-8 lg:grid-cols-4">
              {suggestions.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-border bg-card px-5 py-3 lg:hidden">
        <p className="flex-1">
          <span className="block text-sm text-foreground/75">Total</span>
          <span className="text-lg leading-tight font-medium tabular-nums">
            {formatInr(cart.total)}
          </span>
        </p>
        <Link
          href="/checkout"
          className={buttonVariants({
            size: "lg",
            className: "h-12 px-8 text-base",
          })}
        >
          Checkout
        </Link>
      </div>
    </main>
  );
}
