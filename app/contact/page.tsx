import ContactForm from "@/app/contact/ContactForm";
import PageHeader from "@/components/layout/PageHeader";
import SectionCard from "@/components/ui/SectionCard";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Contact & Collaboration",
  description:
    "Contact AXScout for feedback, collaboration, bug reports, product ideas, and baseball analytics inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        label="Connect with AXScout"
        title="Contact & Collaboration"
        description="Report a bug, suggest an improvement, commission custom baseball analysis, or start a conversation about data and partnerships."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <SectionCard
          title="Send an inquiry"
          description="Choose the request type and share enough detail for a thoughtful follow-up."
        >
          <ContactForm />
        </SectionCard>

        <aside className="space-y-5">
          <section className="rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="text-lg font-semibold text-fg">Good reasons to reach out</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-fg-muted marker:text-accent">
              <li>Report a bug or questionable data point.</li>
              <li>Suggest a feature, metric, or scouting workflow.</li>
              <li>Request custom team, player, or matchup analysis.</li>
              <li>Discuss research, media, data, or product collaboration.</li>
            </ul>
            <p className="mt-4 border-t border-border pt-4 text-sm leading-6 text-fg-subtle">
              Specific examples, URLs, and device details help us investigate quickly.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
