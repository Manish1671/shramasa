import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CartView } from "@/components/commerce/CartView";
import { buttonVariants } from "@/components/ui/button";
import { ApiError, apiFetch, getAccessToken } from "@/lib/api";
import { getCatalogForDisplay } from "@/lib/catalog";
import { cartSuggestions } from "@/lib/routines";
import type { Cart, Product } from "@/lib/types";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage() {
  const token = await getAccessToken();

  if (!token) {
    redirect("/login?next=/cart");
  }

  let cart: Cart | null = null;
  let errorMessage: string | null = null;

  try {
    cart = await apiFetch<Cart>("/cart");
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "Unable to load your cart right now.";
  }

  if (errorMessage || !cart) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-md text-center">
          <h1 className="type-h3">Cart unavailable</h1>
          <p className="mt-4 text-muted-foreground">
            {errorMessage ?? "Unable to load your cart right now."}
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

  let suggestions: Product[] = [];
  try {
    suggestions = cartSuggestions(
      cart.items.map((item) => item.product.slug),
      await getCatalogForDisplay(),
    );
  } catch (error) {
    // The cart itself still works without suggestions.
    console.error("Cart suggestions could not load", error);
  }

  return <CartView initialCart={cart} suggestions={suggestions} />;
}
