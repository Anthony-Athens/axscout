import Link from "next/link";

import AxMark from "@/components/brand/AxMark";
import NavMenu from "@/components/nav/NavMenu";

/**
 * Static shell. The signed-in state is read in the browser (see NavMenu), so
 * the root layout doesn't touch cookies and public pages can be prerendered.
 */
export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <AxMark className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-fg">
            AX<span className="text-accent">Scout</span>
          </span>
        </Link>

        <NavMenu />
      </nav>
    </header>
  );
}
