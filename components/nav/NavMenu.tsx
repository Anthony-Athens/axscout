"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { logout } from "@/app/auth/actions";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

import {
  NAV_ENTRIES,
  isActive,
  isGroup,
  isGroupActive,
  type NavGroup,
  type NavLinkItem,
} from "./navItems";
import { useNavUser, type NavUser, type NavUserState } from "./useNavUser";

/**
 * Menus close on route change by remembering which pathname they were
 * opened on, instead of resetting state in an effect.
 */
function usePathScopedState<T>(pathname: string, closed: T) {
  const [state, setState] = useState<{ value: T; path: string }>({ value: closed, path: pathname });
  const value = state.path === pathname ? state.value : closed;
  const set = (next: T) => setState({ value: next, path: pathname });
  return [value, set] as const;
}

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) closeRef.current();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeRef.current();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return ref;
}

const linkBase =
  "rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("h-3.5 w-3.5 transition-transform duration-150", open && "rotate-180")}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DesktopLink({ item, pathname }: { item: NavLinkItem; pathname: string }) {
  const active = isActive(item, pathname);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        linkBase,
        active ? "bg-surface-raised text-fg" : "text-fg-muted hover:bg-surface-raised/60 hover:text-fg"
      )}
    >
      {item.label}
    </Link>
  );
}

function DesktopGroup({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = usePathScopedState(pathname, false);
  const ref = useDismiss(open, () => setOpen(false));
  const menuId = useId();
  const active = isGroupActive(group, pathname);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        className={cn(
          linkBase,
          "inline-flex items-center gap-1",
          active || open ? "bg-surface-raised text-fg" : "text-fg-muted hover:bg-surface-raised/60 hover:text-fg"
        )}
      >
        {group.label}
        <Chevron open={open} />
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute left-0 top-full z-50 mt-2 w-72 space-y-1 rounded-card bg-surface p-2 shadow-popover"
        >
          {group.items.map((item) => {
            const itemActive = isActive(item, pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={itemActive ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    itemActive ? "bg-surface-raised" : "hover:bg-surface-raised"
                  )}
                >
                  <span className={cn("block text-sm font-semibold", itemActive ? "text-accent" : "text-fg")}>
                    {item.label}
                  </span>
                  {item.description && (
                    <span className="mt-0.5 block text-xs text-fg-subtle">{item.description}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function AccountMenu({ user, pathname }: { user: NavUser; pathname: string }) {
  const [open, setOpen] = usePathScopedState(pathname, false);
  const ref = useDismiss(open, () => setOpen(false));
  const menuId = useId();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Account menu"
        onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-sm font-bold uppercase text-accent ring-1 ring-inset ring-accent/30 transition-colors duration-150 hover:bg-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {user.initial}
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-card bg-surface p-2 shadow-popover"
        >
          <p className="truncate px-3 py-2 text-xs text-fg-subtle">{user.label}</p>
          <Link
            href="/profile"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-fg hover:bg-surface-raised"
          >
            Profile
          </Link>
          <Link
            href="/dashboard"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-fg hover:bg-surface-raised"
          >
            My Teams
          </Link>
          <form action={logout} className="mt-1 border-t border-border pt-1">
            <button
              type="submit"
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-fg-muted hover:bg-surface-raised hover:text-fg"
            >
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function MobileMenu({ user, pathname }: { user: NavUserState; pathname: string }) {
  const [open, setOpen] = usePathScopedState(pathname, false);
  const ref = useDismiss(open, () => setOpen(false));
  const menuId = useId();

  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted transition-colors duration-150 hover:bg-surface-raised hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {open && (
        <nav
          id={menuId}
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface px-4 pb-6 pt-2 shadow-popover"
        >
          <ul className="space-y-1">
            {NAV_ENTRIES.map((entry) =>
              isGroup(entry) ? (
                <li key={entry.label} className="pt-3">
                  <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-fg-subtle">
                    {entry.label}
                  </p>
                  <ul className="space-y-1">
                    {entry.items.map((item) => (
                      <li key={item.href}>
                        <MobileLink item={item} pathname={pathname} />
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={entry.href}>
                  <MobileLink item={entry} pathname={pathname} />
                </li>
              )
            )}
          </ul>

          <div className="mt-5 border-t border-border pt-5">
            {user ? (
              <div className="space-y-1">
                <p className="truncate px-3 pb-1 text-xs text-fg-subtle">Signed in as {user.label}</p>
                <MobileLink item={{ label: "Profile", href: "/profile" }} pathname={pathname} />
                <form action={logout}>
                  <button
                    type="submit"
                    className="block w-full rounded-lg px-3 py-2.5 text-left text-base font-medium text-fg-muted hover:bg-surface-raised hover:text-fg"
                  >
                    Log out
                  </button>
                </form>
              </div>
            ) : user === undefined ? null : (
              <div className="grid grid-cols-2 gap-3">
                <Link href="/login" className={buttonClasses({ variant: "secondary" })}>
                  Log in
                </Link>
                <Link href="/signup" className={buttonClasses({ variant: "primary" })}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

function MobileLink({ item, pathname }: { item: NavLinkItem; pathname: string }) {
  const active = isActive(item, pathname);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "block rounded-lg px-3 py-2.5 text-base font-medium transition-colors duration-150",
        active ? "bg-surface-raised text-accent" : "text-fg hover:bg-surface-raised"
      )}
    >
      {item.label}
    </Link>
  );
}

export default function NavMenu() {
  const pathname = usePathname();
  const user = useNavUser(pathname);

  return (
    <>
      <ul className="hidden items-center gap-1 lg:flex">
        {NAV_ENTRIES.map((entry) => (
          <li key={isGroup(entry) ? entry.label : entry.href}>
            {isGroup(entry) ? (
              <DesktopGroup group={entry} pathname={pathname} />
            ) : (
              <DesktopLink item={entry} pathname={pathname} />
            )}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        {user ? (
          <AccountMenu user={user} pathname={pathname} />
        ) : user === undefined ? (
          // Reserve the avatar's space while the session is read, so nothing jumps.
          <span aria-hidden="true" className="hidden h-9 w-9 sm:block" />
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
              Log in
            </Link>
            <Link href="/signup" className={buttonClasses({ variant: "primary", size: "sm" })}>
              Sign up
            </Link>
          </div>
        )}
        <MobileMenu user={user} pathname={pathname} />
      </div>
    </>
  );
}
