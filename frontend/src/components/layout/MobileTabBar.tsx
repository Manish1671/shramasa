"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, House, LayoutGrid, ShoppingBag, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/shop", label: "Shop", icon: LayoutGrid },
  { href: "/wishlist", label: "Saved", icon: Heart },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/account", label: "Account", icon: UserRound },
] as const;

/** Phone navigation. Pages with their own buy or checkout bar leave it out. */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) {
    return null;
  }

  const hasOwnBar = pathname.startsWith("/shop/") || pathname === "/cart";

  return (
    <>
      {/* Keeps the end of the footer clear of the bar. */}
      <div
        className="-mt-px h-20 shrink-0 bg-ink lg:hidden"
        aria-hidden="true"
      />
      {hasOwnBar ? null : (
        <nav
          aria-label="Quick links"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card lg:hidden"
        >
          <ul className="mx-auto grid max-w-md grid-cols-5">
            {TABS.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[3.75rem] flex-col items-center justify-center gap-1 text-xs outline-none focus-visible:bg-secondary",
                      active
                        ? "font-medium text-foreground"
                        : "text-foreground/70",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-300",
                        active && "bg-honey",
                      )}
                    >
                      <Icon className="size-[1.15rem]" aria-hidden="true" />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
