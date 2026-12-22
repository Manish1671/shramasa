"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AddToCartButton } from "@/components/commerce/AddToCartButton";
import { WishlistToggleButton } from "@/components/commerce/WishlistToggleButton";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/format";

type ProductPurchaseControlsProps = {
  productId: string;
  productName: string;
  price: number;
  stock: number;
  initialWishlisted: boolean;
};

export function ProductPurchaseControls({
  productId,
  productName,
  price,
  stock,
  initialWishlisted,
}: ProductPurchaseControlsProps) {
  const [quantity, setQuantity] = useState(1);
  const outOfStock = stock <= 0;

  // Phones get a buy bar whenever the main button is off the screen.
  const mainButton = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const target = mainButton.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShowBar(!entry.isIntersecting),
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-6">
      <div className="flex gap-3">
        <div
          className="flex h-13 shrink-0 items-center rounded-full border border-foreground/25"
          role="group"
          aria-label="Quantity"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 hover:bg-secondary"
            aria-label="Decrease quantity"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            <Minus className="size-3.5" />
          </Button>
          <span
            className="min-w-6 text-center text-base tabular-nums"
            aria-live="polite"
          >
            {quantity}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 hover:bg-secondary"
            aria-label="Increase quantity"
            disabled={outOfStock || quantity >= stock}
            onClick={() => setQuantity((value) => Math.min(stock, value + 1))}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
        <div ref={mainButton} className="min-w-0 flex-1">
          <AddToCartButton
            productId={productId}
            quantity={quantity}
            disabled={outOfStock}
            size="lg"
            label={outOfStock ? "Sold out" : "Add to cart"}
            className="h-13 text-base font-medium"
          />
        </div>
      </div>

      <div className="mt-3 flex items-start gap-3">
        <AddToCartButton
          productId={productId}
          quantity={quantity}
          disabled={outOfStock}
          size="lg"
          variant="outline"
          label="Buy now"
          redirectToCart
          className="h-13 border-foreground/80 bg-transparent text-base font-medium hover:bg-secondary hover:text-foreground"
        />
        <WishlistToggleButton
          productId={productId}
          initialSaved={initialWishlisted}
          className="size-13 rounded-full border border-foreground/25 hover:bg-secondary"
        />
      </div>

      {showBar && !outOfStock ? (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-border bg-card px-5 py-3 lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-foreground/75">{productName}</p>
            <p className="text-lg leading-tight font-medium tabular-nums">
              {formatInr(price * quantity)}
            </p>
          </div>
          <div className="w-40 shrink-0">
            <AddToCartButton
              productId={productId}
              quantity={quantity}
              size="lg"
              label="Add to cart"
              className="h-12 text-base font-medium"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
