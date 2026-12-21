import { LegalLayout } from "@/components/legal/LegalLayout";
import { privacyPolicySections } from "@/data/legal";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How UPSHIFT collects, uses, stores, and protects personal information, drafted to account for applicable Indian privacy legislation including the DPDP Act, 2023.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      eyebrow="Legal · Privacy Policy"
      title="Your Privacy Matters."
      description="Transparency and trust are at the heart of everything we do. Here's how we handle your information."
      sections={privacyPolicySections}
      alternateLink={{
        label: "Terms & Conditions",
        href: "/terms-and-conditions",
      }}
    />
  );
}
