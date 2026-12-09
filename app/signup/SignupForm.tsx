"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signup } from "./actions";

const initialState: Awaited<ReturnType<typeof signup>> = {};

export default function SignupForm() {
  const [state, formAction, pending] = useActionState(signup, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-fg-muted">
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.fullName && (
          <p className="mt-2 text-sm text-negative">{state.fieldErrors.fullName}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-fg-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.email && (
          <p className="mt-2 text-sm text-negative">{state.fieldErrors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-fg-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          required
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <p className="mt-2 text-xs text-fg-subtle">Use at least 8 characters.</p>
        {state.fieldErrors?.password && (
          <p className="mt-2 text-sm text-negative">{state.fieldErrors.password}</p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent-strong px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-strong-hover disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create Account"}
      </button>

      <p className="text-sm text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent hover:text-fg">
          Log in
        </Link>
      </p>
    </form>
  );
}
