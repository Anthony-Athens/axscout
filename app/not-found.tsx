import AxMark from "@/components/brand/AxMark";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl py-16 text-center sm:py-24">
      <AxMark className="mx-auto h-16 w-16 opacity-80" />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-accent">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-fg md:text-5xl">
        This page is out of the lineup.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-7 text-fg-muted">
        The page may have moved, or the address may be incorrect. The AXScout dashboard is a good place to get back into the game.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/" variant="secondary">
          Return Home
        </ButtonLink>
        <ButtonLink href="/dashboard">View Dashboard</ButtonLink>
      </div>
    </section>
  );
}
