"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";

const EVENT = "shramasa:added-to-cart";

export function announceAddedToCart(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

/** Confirms an item was added, from anywhere in the shop. */
export function CartToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    function onAdded(event: Event) {
      window.clearTimeout(timer);
      setMessage((event as CustomEvent<string>).detail);
      timer = window.setTimeout(() => setMessage(null), 5000);
    }
    window.addEventListener(EVENT, onAdded);
    return () => {
      window.removeEventListener(EVENT, onAdded);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-[70] flex justify-center lg:right-8 lg:bottom-8 lg:left-auto"
    >
      {message ? (
        <div className="reveal pointer-events-auto flex items-center gap-3 rounded-full bg-primary py-2 pr-2 pl-5 text-sm text-primary-foreground shadow-[0_12px_40px_#18241e40]">
          <Check className="size-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
          <Link
            href="/cart"
            onClick={() => setMessage(null)}
            className="flex h-10 shrink-0 items-center rounded-full bg-apricot px-5 font-medium text-primary transition-colors duration-300 hover:bg-honey"
          >
            View cart
          </Link>
        </div>
      ) : null}
    </div>
  );
}
