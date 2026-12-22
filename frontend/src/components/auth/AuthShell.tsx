import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Shared layout for signing in and creating an account. */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="flex-1 px-5 py-6 sm:px-8 sm:py-12 lg:px-10">
      <div className="mx-auto grid max-w-[68rem] overflow-hidden rounded-4xl bg-honey lg:grid-cols-[1fr_1.1fr]">
        <div className="relative hidden lg:block">
          <Image
            src="/concerns/dullness-glow.jpg"
            alt=""
            fill
            sizes="(min-width: 1024px) 34rem, 1px"
            className="object-cover"
          />
        </div>
        <div className="px-6 py-8 sm:px-12 sm:py-12">
          <h1 className="type-h2">{title}</h1>
          <p className="mt-2 text-base leading-7 text-foreground/80">
            {description}
          </p>
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </main>
  );
}
