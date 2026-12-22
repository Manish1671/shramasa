"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useCallback, useState } from "react";

import { registerAction } from "@/app/auth/actions";
import { initialAuthState } from "@/app/auth/state";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function RegisterForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialAuthState,
  );
  const [googleError, setGoogleError] = useState<string | null>(null);
  const handleGoogleError = useCallback((message: string) => {
    setGoogleError(message);
  }, []);

  const error = googleError ?? state.error;

  return (
    <>
      <form
        action={formAction}
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={() => setGoogleError(null)}
      >
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="full-name">Full Name</Label>
          <Input
            id="full-name"
            name="fullName"
            placeholder="Enter your full name"
            autoComplete="name"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            minLength={2}
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="+91 00000 00000"
            autoComplete="tel"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            minLength={8}
            maxLength={72}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm Password</Label>
          <Input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            autoComplete="new-password"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            minLength={8}
            maxLength={72}
            required
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="h-13 w-full text-base sm:col-span-2"
          disabled={isPending}
        >
          {isPending ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="mt-6">
        <GoogleSignInButton nextPath={nextPath} onError={handleGoogleError} />
      </div>

      <p className="mt-8 text-center text-sm text-foreground/80">
        Already have an account?{" "}
        <Link
          href={
            nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"
          }
          className="inline-block py-2 font-medium text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="You need an account to order, save products and see past orders."
    >
      <Suspense fallback={<div className="min-h-96" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
