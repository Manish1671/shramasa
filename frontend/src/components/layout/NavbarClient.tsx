"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { MegaMenu } from "@/components/layout/MegaMenu";
import { Button } from "@/components/ui/button";
import { shopCategoryHref, shopConcernHref } from "@/lib/concerns";
import { NAV_ITEMS } from "@/lib/nav-menu";
import { cn } from "@/lib/utils";

type NavbarClientProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  cartCount: number;
};

const SEARCH_IDEAS = [
  { label: "Vitamin C", href: "/shop?q=vitamin%20c" },
  { label: "Niacinamide", href: "/shop?q=niacinamide" },
  { label: "Acne", href: shopConcernHref("acne-breakouts") },
  { label: "Hair fall", href: shopConcernHref("hair-fall-weakness") },
  { label: "Sunscreen", href: "/shop?q=sunscreen" },
  { label: "Kits", href: shopCategoryHref("ritual-kits") },
];

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function NavbarClient({
  isAuthenticated,
  isAdmin,
  cartCount,
}: NavbarClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputId = useId();
  const closeTimer = useRef<number | undefined>(undefined);

  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileSection, setMobileSection] = useState<string | null>(null);

  const isHome = pathname === "/";
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 24,
    () => false,
  );
  // At the top of the home page the header sits directly on the banner photo.
  const overBanner = isHome && !scrolled && !open && !searchOpen && !menu;

  function openMenu(id: string) {
    window.clearTimeout(closeTimer.current);
    setSearchOpen(false);
    setMenu(id);
  }

  function scheduleClose() {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setMenu(null);
    }, 70);
  }

  function cancelClose() {
    window.clearTimeout(closeTimer.current);
  }

  // Moving to another page closes everything.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setMenu(null);
    setSearchOpen(false);
    setMobileSection(null);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(null);
        setSearchOpen(false);
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  const iconLinkClass =
    "inline-flex size-10 items-center justify-center text-foreground/80 transition-colors duration-300 hover:text-foreground";

  const activeMega = NAV_ITEMS.find((item) => item.id === menu && item.mega);
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      className={cn(
        "z-50 border-b text-foreground transition-colors duration-300",
        overBanner
          ? "border-transparent bg-transparent"
          : "border-border bg-card",
        isHome ? "fixed inset-x-0 top-9" : "sticky top-0",
      )}
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelClose}
    >
      <div className="px-6 sm:px-8 lg:px-10">
        <nav
          aria-label="Primary navigation"
          className="mx-auto grid h-[4.5rem] max-w-[80rem] grid-cols-[auto_1fr_auto] items-center gap-2 min-[360px]:gap-4"
        >
          <Link
            href="/"
            className="py-2 font-heading text-[1.75rem] leading-none min-[360px]:text-[2rem] tracking-[-0.01em] text-foreground transition-opacity duration-300 hover:opacity-75"
          >
            Shramasa
          </Link>

          <div className="hidden justify-center lg:flex">
            <ul className="flex items-center gap-4 xl:gap-9">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.id === "bestsellers"
                    ? false
                    : item.href === "/shop"
                      ? pathname === "/shop" || pathname.startsWith("/shop/")
                      : item.href.startsWith("/shop?")
                        ? false
                        : pathname === item.href ||
                          (item.href !== "/" && pathname.startsWith(item.href));
                const isOpen = menu === item.id;

                return (
                  <li
                    key={item.id}
                    onMouseEnter={() =>
                      item.mega ? openMenu(item.id) : setMenu(null)
                    }
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "relative py-1 text-[0.95rem] transition-colors duration-300",
                        active || isOpen || overBanner
                          ? "text-foreground"
                          : "text-foreground/75 hover:text-foreground",
                      )}
                      aria-expanded={item.mega ? isOpen : undefined}
                      aria-haspopup={item.mega ? "true" : undefined}
                      aria-controls={item.mega ? `mega-${item.id}` : undefined}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "absolute inset-x-0 -bottom-0.5 mx-auto h-px bg-foreground/70 transition-[width,opacity] duration-300 ease-out",
                          active || isOpen
                            ? "w-full opacity-100"
                            : "w-0 opacity-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
              {isAdmin ? (
                <li>
                  <Link
                    href="/admin"
                    className="text-[0.95rem] text-foreground/75 transition-colors duration-300 hover:text-foreground"
                  >
                    Admin
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>

          <div
            className={cn(
              "col-start-3 flex items-center rounded-full transition-colors duration-300",
              overBanner && "bg-card px-1",
            )}
          >
            <button
              type="button"
              className={iconLinkClass}
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => {
                setMenu(null);
                setOpen(false);
                setSearchOpen((value) => !value);
              }}
            >
              <Search aria-hidden="true" className="size-[1.05rem]" />
            </button>
            <Link
              href="/wishlist"
              className={cn(iconLinkClass, "hidden lg:inline-flex")}
              aria-label="Wishlist"
            >
              <Heart aria-hidden="true" className="size-[1.05rem]" />
            </Link>
            <Link
              href={isAuthenticated ? "/account" : "/login"}
              className={cn(iconLinkClass, "hidden lg:inline-flex")}
              aria-label={isAuthenticated ? "Account" : "Log in"}
            >
              <UserRound aria-hidden="true" className="size-[1.05rem]" />
            </Link>
            <Link
              href="/cart"
              className={cn(iconLinkClass, "relative")}
              aria-label={
                cartCount > 0
                  ? `Shopping cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                  : "Shopping cart"
              }
            >
              <ShoppingBag aria-hidden="true" className="size-[1.05rem]" />
              {cartCount > 0 ? (
                <span className="absolute top-0.5 right-0 flex h-[1.1rem] min-w-[1.1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] font-medium text-primary-foreground tabular-nums">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10 text-foreground hover:bg-secondary hover:text-foreground lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => {
                setSearchOpen(false);
                setOpen((value) => !value);
              }}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
          </div>
        </nav>
      </div>

      {searchOpen ? (
        <div className="border-t border-border bg-card px-6 py-4 sm:px-8 lg:px-10">
          <form
            className="mx-auto flex max-w-[80rem] items-center gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const next = query.trim();
              setSearchOpen(false);
              router.push(
                next ? `/shop?q=${encodeURIComponent(next)}` : "/shop",
              );
            }}
          >
            <label htmlFor={searchInputId} className="sr-only">
              Search the collection
            </label>
            <input
              id={searchInputId}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
              placeholder="Try “niacinamide” or “dry hair”"
              className="h-11 w-full border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="text-[0.95rem] font-medium text-foreground transition-colors duration-300 hover:text-foreground/70"
            >
              Search
            </button>
          </form>
          <div className="mx-auto mt-2 flex max-w-[80rem] flex-wrap gap-2 pb-1">
            {SEARCH_IDEAS.map((idea) => (
              <Link
                key={idea.label}
                href={idea.href}
                onClick={() => setSearchOpen(false)}
                className="flex h-10 items-center rounded-full bg-honey px-4 text-sm transition-colors duration-300 hover:bg-apricot"
              >
                {idea.label}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {activeMega ? (
        <div className="hidden lg:block">
          <MegaMenu item={activeMega} />
        </div>
      ) : null}

      {open ? (
        <div
          id="mobile-menu"
          className="h-[calc(100svh-6.75rem)] overflow-y-auto border-t border-border bg-card px-6 pt-2 pb-28 lg:hidden"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const expanded = mobileSection === item.id;
              const labelClass =
                "flex min-h-14 w-full items-center justify-between font-heading text-2xl font-medium tracking-tight";
              return (
                <div key={item.id} className="border-b border-border">
                  {item.mega ? (
                    <button
                      type="button"
                      className={labelClass}
                      aria-expanded={expanded}
                      onClick={() =>
                        setMobileSection(expanded ? null : item.id)
                      }
                    >
                      {item.label}
                      <ChevronDown
                        className={cn(
                          "size-5 text-foreground/60 transition-transform duration-300",
                          expanded && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={labelClass}
                    >
                      {item.label}
                    </Link>
                  )}
                  {item.mega && expanded ? (
                    <div className="space-y-5 pt-1 pb-6">
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex h-11 w-fit items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground"
                      >
                        {item.id === "shop"
                          ? "Shop all products"
                          : `Shop all ${item.label.toLowerCase()}`}
                      </Link>
                      {item.mega.columns.map((column) => (
                        <div key={column.title}>
                          <p className="eyebrow">{column.title}</p>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {column.links.map((link) => (
                              <li key={`${link.href}-${link.label}`}>
                                <Link
                                  href={link.href}
                                  onClick={() => setOpen(false)}
                                  className="flex h-10 items-center rounded-full bg-honey px-4 text-sm"
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <Link
              href={isAuthenticated ? "/account" : "/login"}
              onClick={() => setOpen(false)}
              className="flex min-h-14 items-center font-heading text-2xl font-medium tracking-tight"
            >
              {isAuthenticated ? "Account" : "Log in"}
            </Link>
            {isAdmin ? (
              <Link
                href="/admin"
                className="pt-3 font-heading text-2xl tracking-tight text-foreground"
              >
                Admin
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
