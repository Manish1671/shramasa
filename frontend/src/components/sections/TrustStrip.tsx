import { Section } from "@/components/layout/Section";

const TRUST_ITEMS = [
  "Secure checkout",
  "Cash on Delivery",
  "Easy returns",
  "Free delivery across India",
] as const;

export function TrustStrip() {
  return (
    <Section tone="forest" space="compact" aria-label="Shopping reassurance">
      <ul className="grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-0">
        {TRUST_ITEMS.map((item, index) => (
          <li
            key={item}
            className={
              index > 0
                ? "flex items-center justify-center px-3 text-center sm:border-l sm:border-primary-foreground/20 sm:px-6"
                : "flex items-center justify-center px-3 text-center sm:px-6"
            }
          >
            <span className="font-heading text-xl leading-tight font-medium lg:text-2xl">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
