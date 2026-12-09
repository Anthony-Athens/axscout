"use client";

import { useActionState } from "react";

import { updateProfile } from "./actions";

export default function ProfileForm({
  fullName,
  username,
}: {
  fullName: string;
  username: string;
}) {
  const [state, formAction, pending] = useActionState(updateProfile, {});

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-fg-muted">
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          defaultValue={fullName}
          autoComplete="name"
          required
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.fullName && (
          <p className="mt-2 text-sm text-negative">{state.fieldErrors.fullName}</p>
        )}
      </div>

      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-medium text-fg-muted">
          Username <span className="font-normal text-fg-subtle">(optional)</span>
        </label>
        <input
          id="username"
          name="username"
          defaultValue={username}
          autoComplete="username"
          className="w-full rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        {state.fieldErrors?.username && (
          <p className="mt-2 text-sm text-negative">{state.fieldErrors.username}</p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-negative">{state.error}</p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-positive">{state.success}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent-strong px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-strong-hover disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
