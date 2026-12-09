"use client";

import Link from "next/link";
import { useActionState } from "react";

import { login } from "./actions";

const initialState: Awaited<ReturnType<typeof login>> = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="space-y-5">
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
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.email && (
          <p id="email-error" className="mt-2 text-sm text-negative">
            {state.fieldErrors.email}
          </p>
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
          autoComplete="current-password"
          required
          aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.password && (
          <p id="password-error" className="mt-2 text-sm text-negative">
            {state.fieldErrors.password}
          </p>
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
        {pending ? "Logging in..." : "Log In"}
      </button>

      <p className="text-sm text-fg-muted">
        New to AXScout?{" "}
        <Link href="/signup" className="font-medium text-accent hover:text-fg">
          Create an account
        </Link>
      </p>
    </form>
  );
}
