import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Shramasa account to order and save products.",
};

export default function RegisterLayout({ children }: LayoutProps<"/register">) {
  return children;
}
