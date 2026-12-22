"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useCallback, useState } from "react";

import { loginAction } from "@/app/auth/actions";
import { initialAuthState } from "@/app/auth/state";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialAuthState,
  );
  const [googleError, setGoogleError] = useState<string | null>(null);
  const handleGoogleError = useCallback((message: string) => {
    setGoogleError(message);
  }, []);

  const error = googleError ?? state.error;

  return (
    <>
      {searchParams.get("reset") === "1" ? (
        <p className="mb-5 text-sm" role="status">
          Your password has been updated. Please log in.
        </p>
      ) : null}
      <form
        action={formAction}
        className="space-y-5"
        onSubmit={() => setGoogleError(null)}
      >
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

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
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            className="h-12 rounded-xl border-foreground/20 bg-background px-4"
            minLength={8}
            maxLength={72}
            required
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label
            htmlFor="remember-me"
            className="font-normal text-foreground/80"
          >
            <Checkbox id="remember-me" name="rememberMe" value="true" />
            Remember me
          </Label>
          <Link
            href="/forgot-password"
            className="py-2.5 text-sm font-medium underline underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="h-13 w-full text-base"
          disabled={isPending}
        >
          {isPending ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <div className="mt-6">
        <GoogleSignInButton nextPath={nextPath} onError={handleGoogleError} />
      </div>

      <p className="mt-8 text-center text-sm text-foreground/80">
        Don&apos;t have an account?{" "}
        <Link
          href={
            nextPath
              ? `/register?next=${encodeURIComponent(nextPath)}`
              : "/register"
          }
          className="inline-block py-2 font-medium text-foreground underline underline-offset-4"
        >
          Create account
        </Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      description="Log in to see your cart, orders and saved products."
    >
      <Suspense fallback={<div className="min-h-96" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
