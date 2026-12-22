import Link from "next/link";

const SHOP_LINKS = [
  ["/shop", "All products"],
  ["/shop?category=face-care", "Face Care"],
  ["/shop?category=hair-care", "Hair Care"],
  ["/shop?category=body-care", "Body Care"],
  ["/shop?category=lip-fragrance", "Lip & Fragrance"],
  ["/shop?category=ritual-kits", "Kits"],
] as const;

const ABOUT_LINKS = [
  ["/about", "Our Story"],
  ["/about#ingredients", "Ingredients"],
  ["/contact", "Contact"],
] as const;

const CARE_LINKS = [
  ["/care#shipping", "Shipping"],
  ["/care#returns", "Returns"],
  ["/care#faq", "FAQs"],
  ["/orders", "Orders"],
] as const;

function FooterNav({
  label,
  links,
  className,
}: {
  className?: string;
  label: string;
  links: ReadonlyArray<readonly [string, string]>;
}) {
  return (
    <nav aria-label={label} className={className}>
      <h2 className="text-base font-medium text-primary-foreground">{label}</h2>
      <ul className="mt-2 text-[0.95rem] text-primary-foreground/80 lg:mt-4">
        {links.map(([href, text]) => (
          <li key={`${href}-${text}`}>
            <Link
              href={href}
              className="flex min-h-10 items-center transition-colors duration-300 hover:text-primary-foreground lg:min-h-9"
            >
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-ink px-6 text-primary-foreground sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[80rem] py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.5fr_0.7fr_0.7fr_0.7fr] lg:gap-16">
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="font-heading text-[1.85rem] tracking-[-0.01em] text-primary-foreground transition-opacity duration-300 hover:opacity-80"
            >
              Shramasa
            </Link>
            <p className="mt-2 max-w-xs text-[0.95rem] leading-7 text-primary-foreground/80">
              Skin, hair and body care for every day. Free delivery across
              India, with cash on delivery or online payment.
            </p>
          </div>

          <FooterNav
            label="Shop"
            links={SHOP_LINKS}
            className="row-span-2 lg:row-span-1"
          />
          <FooterNav label="About" links={ABOUT_LINKS} />
          <FooterNav label="Customer Care" links={CARE_LINKS} />
        </div>

        <div className="mt-9 flex flex-col gap-2 border-t border-primary-foreground/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-primary-foreground/75">
            © 2026 Shramasa. All rights reserved.
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap gap-x-6 text-sm text-primary-foreground/80"
          >
            <Link
              href="/privacy"
              className="py-2.5 transition-colors duration-300 hover:text-primary-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="py-2.5 transition-colors duration-300 hover:text-primary-foreground"
            >
              Terms
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
