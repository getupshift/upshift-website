import { LegalLayout } from "@/components/legal/LegalLayout";
import { termsSections } from "@/data/legal";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Terms & Conditions",
  description:
    "Website usage terms and agency engagement overview for UPSHIFT services across web development, SEO, GEO & AEO, branding, automation, CRM, and ERP.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Terms & Conditions"
      title="Clear Terms. Better Partnerships."
      description="Here's what you should know when using our website and working with our team."
      sections={termsSections}
      alternateLink={{
        label: "Privacy Policy",
        href: "/privacy-policy",
      }}
    />
  );
}
