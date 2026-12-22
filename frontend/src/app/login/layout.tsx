import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to see your cart, orders and saved products.",
};

export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return children;
}
