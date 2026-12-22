import type { Metadata } from "next";
import Link from "next/link";

import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Shramasa for product questions, order support, or partnership enquiries.",
};

const QUICK_ANSWERS = [
  ["/orders", "Check your order status"],
  ["/care#shipping", "Delivery"],
  ["/care#returns", "Returns"],
  ["/care#faq", "Common questions"],
] as const;

export default function ContactPage() {
  return (
    <main className="px-6 py-8 sm:px-8 sm:py-12 lg:px-10">
      <div className="mx-auto grid max-w-[80rem] items-start gap-5 lg:grid-cols-[1fr_1.2fr] lg:gap-10">
        <div className="rounded-3xl bg-honey px-6 py-7 sm:px-10 sm:py-10">
          <h1 className="type-h2 text-balance">Write to us</h1>
          <p className="mt-3 text-base leading-7 text-foreground/80">
            Ask about a product, an order or working with us. We aim to reply by
            email within 1–2 business days.
          </p>
          <p className="mt-6 font-medium">You may find it faster here</p>
          <ul className="mt-2">
            {QUICK_ANSWERS.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="link-quiet py-2">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ContactForm />
      </div>
    </main>
  );
}
