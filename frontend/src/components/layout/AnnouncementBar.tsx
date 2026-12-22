"use client";

import { usePathname } from "next/navigation";

export function AnnouncementBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      className={
        pathname === "/"
          ? "fixed inset-x-0 top-0 z-[60] h-9 bg-primary px-4 py-2 text-center text-[clamp(0.7rem,3.4vw,0.8125rem)] leading-5 text-primary-foreground"
          : "h-9 bg-primary px-4 py-2 text-center text-[clamp(0.7rem,3.4vw,0.8125rem)] leading-5 text-primary-foreground"
      }
    >
      Free delivery across India, cash on delivery available
    </div>
  );
}
