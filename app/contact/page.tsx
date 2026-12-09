import ContactForm from "@/app/contact/ContactForm";
import CenteredPage from "@/components/layout/CenteredPage";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Contact & Collaboration",
  description:
    "Contact AXScout for feedback, collaboration, bug reports, product ideas, and baseball analytics inquiries.",
  path: "/contact",
});

const reasons = [
  "Report a bug or questionable data point",
  "Suggest a feature, metric, or workflow",
  "Request custom team, player, or matchup analysis",
  "Discuss research, media, data, or partnerships",
];

export default function ContactPage() {
  return (
    <CenteredPage
      size="md"
      label="Connect with AXScout"
      title="Contact & Collaboration"
      description="Report a bug, suggest an improvement, commission custom analysis, or start a conversation about data and partnerships."
      footer="Specific examples, URLs, and device details help us investigate quickly."
    >
      <ul className="mb-6 grid gap-2 border-b border-border pb-6 text-sm text-fg-muted sm:grid-cols-2">
        {reasons.map((reason) => (
          <li key={reason} className="flex gap-2">
            <span aria-hidden="true" className="text-accent">✓</span>
            {reason}
          </li>
        ))}
      </ul>
      <ContactForm />
    </CenteredPage>
  );
}
