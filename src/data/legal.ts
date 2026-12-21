import { siteConfig } from "@/config/site";

export interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export const privacyPolicySections: LegalSection[] = [
  {
    id: "introduction",
    number: "01",
    title: "Introduction",
    paragraphs: [
      `This Privacy Policy explains how ${siteConfig.legal.entityName} (operating under the working brand name "${siteConfig.name}") handles personal information collected through this website and related project inquiry communications.`,
      "Transparency and trust guide how we build digital products and how we treat visitor information. Please review this document carefully. It is drafted as a working baseline aligned with the nature of our agency services and is intended for formal review by a qualified legal professional prior to final publication.",
      "Note on Indian privacy law: Where applicable, this policy is structured to account for India's Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable rules and commencement provisions in force from time to time, alongside other privacy obligations that may apply based on visitor location.",
    ],
    callout:
      "Draft status: Legal business identity, registered address, contact emails, and final compliance sign-off remain configurable placeholders until verified and reviewed by legal counsel.",
  },
  {
    id: "information-we-collect",
    number: "02",
    title: "Information We Collect",
    paragraphs: [
      "We aim to collect only the information reasonably necessary to operate this website, respond to inquiries, improve service quality, and fulfill contractual obligations where you engage us.",
      "Depending on how you interact with this website, information falls into two categories: personal information you choose to share directly, and limited technical information processed automatically to serve and protect the site.",
    ],
  },
  {
    id: "personal-information",
    number: "03",
    title: "Personal Information",
    paragraphs: [
      "When you submit a project inquiry form or correspond with us directly, we may collect:",
    ],
    bullets: [
      "Your name and business or project name.",
      "Your email address and optional telephone number.",
      "The service category you are interested in and optional estimated budget range.",
      "Project descriptions, requirements, or other information you voluntarily include in your message.",
      "Any follow-up correspondence or documents shared during scoping or active client engagements (which are governed separately by project agreements where applicable).",
    ],
  },
  {
    id: "automatically-collected-information",
    number: "04",
    title: "Information Collected Automatically",
    paragraphs: [
      "Like most websites, our hosting infrastructure and server logs may automatically process basic technical metadata when you visit pages, such as IP address, browser type, device category, operating system, referring URL, requested page path, and timestamps.",
      "This information is used for operational delivery, diagnosing errors, preventing abuse or spam, and maintaining website security. This application does not collect precise GPS location data or covertly fingerprint visitors.",
    ],
  },
  {
    id: "how-we-use-information",
    number: "05",
    title: "How We Use Your Information",
    paragraphs: [
      "We use personal information strictly for legitimate, clear purposes—including:",
    ],
    bullets: [
      "Reviewing and responding to project inquiries, consultation requests, or general questions.",
      "Preparing proposals, estimates, and scopes of work when requested.",
      "Delivering contracted services and managing ongoing client communication.",
      "Protecting the website and contact endpoints against spam, fraud, and security threats.",
      "Maintaining operational records and meeting applicable legal, accounting, or regulatory duties.",
    ],
  },
  {
    id: "cookies-and-tracking",
    number: "06",
    title: "Cookies and Tracking Technologies",
    paragraphs: [
      "By default, this codebase does not install advertising pixels, cross-site behavioral trackers, or third-party marketing cookies.",
      "Strictly necessary browser storage or session mechanisms may be used by hosting platforms or future security/accessibility features solely to ensure reliable operation. If optional cookies or tracking technologies are added in the future (for example, consent-based analytics or embedded tools), this policy will be updated and appropriate notice or consent controls will be implemented before activation.",
    ],
  },
  {
    id: "website-analytics",
    number: "07",
    title: "Website Analytics",
    paragraphs: [
      siteConfig.legal.analyticsSummary,
      "Should we later adopt privacy-respecting or third-party analytics tools to understand overall site performance and visitor navigation patterns, we will update this section to name the exact provider, explain what data is processed, and describe available opt-out or consent choices.",
    ],
  },
  {
    id: "contact-forms-communication",
    number: "08",
    title: "Contact Forms and Communication",
    paragraphs: [
      "Our contact form uses client- and server-side validation plus basic anti-spam checks (including a hidden honeypot field and lightweight rate limiting) before forwarding valid submissions.",
      "Submissions are transmitted only when an authorized backend delivery integration (such as a configured email API or HTTPS webhook) is actively connected in the deployment environment. If no delivery backend is configured, the form reports that live delivery is unavailable rather than storing or pretending to send your message.",
      "Please avoid submitting sensitive personal data (such as government identification numbers, passwords, or payment card details) through the general inquiry form.",
    ],
  },
  {
    id: "data-sharing-third-parties",
    number: "09",
    title: "Data Sharing and Third-Party Services",
    paragraphs: [
      "We do not sell your personal information. However, operating a modern website and delivering agency services may involve carefully selected third-party processors who handle limited data on our behalf—for example:",
    ],
    bullets: [
      "Website hosting, CDN, and infrastructure providers serving this application.",
      "Email delivery providers (such as Resend, if configured via RESEND_API_KEY) used to route inquiry form messages to our team.",
      "Configured webhook, automation, or CRM platforms (if enabled via CONTACT_WEBHOOK_URL) used to organize inquiries.",
      "Professional advisors or legal/regulatory authorities where strictly required by applicable law.",
    ],
  },
  {
    id: "data-storage-security",
    number: "10",
    title: "Data Storage and Security",
    paragraphs: [
      "We apply reasonable technical and organizational safeguards appropriate for a digital agency—including encrypted HTTPS transport in production, strict input validation, environment-based secret management, minimal data collection, and access restrictions to authorized personnel.",
      "No internet transmission or electronic storage system can be guaranteed to be 100% secure. If you suspect any unauthorized interaction related to our website or communications, please notify us immediately using the contact details below.",
    ],
  },
  {
    id: "data-retention",
    number: "11",
    title: "Data Retention",
    paragraphs: [
      "We retain inquiry details and correspondence only for as long as reasonably necessary to respond to your request, maintain business follow-up context, fulfill contractual obligations, or satisfy legal, tax, and audit requirements.",
      "When personal information is no longer required for these purposes, we take reasonable steps to securely delete, archive, or anonymize it subject to any applicable statutory retention periods.",
    ],
  },
  {
    id: "your-privacy-rights",
    number: "12",
    title: "Your Privacy Rights",
    paragraphs: [
      "Depending on applicable law (including rights contemplated under India's Digital Personal Data Protection Act, 2023 once relevant provisions are in effect, and comparable international frameworks where applicable), you may have rights to:",
    ],
    bullets: [
      "Request access to a summary of personal data we hold about you and how it is processed.",
      "Request correction, completion, or updating of inaccurate personal information.",
      "Request erasure of personal data where it is no longer required for the purpose collected or where retention is not legally mandated.",
      "Withdraw consent where processing relies on your consent (which may affect our ability to respond to ongoing requests).",
      "Nominate an individual or raise a grievance regarding our handling of personal data, and seek recourse before competent authorities where provided by law.",
    ],
  },
  {
    id: "external-links",
    number: "13",
    title: "External Website Links",
    paragraphs: [
      "This website may contain links to third-party platforms, documentation, social media profiles, or external tools. We are not responsible for the content, security, or privacy practices of external websites. We encourage you to read the privacy policies of any external service you visit.",
    ],
  },
  {
    id: "childrens-privacy",
    number: "14",
    title: "Children's Privacy",
    paragraphs: [
      "Our website and agency services are directed at businesses, founders, and adult decision-makers. We do not knowingly collect personal information from individuals under the age of 18 (or the relevant age of majority under applicable law) without appropriate verifiable parental or guardian consent. If you believe a child has submitted personal data to us, please contact us so we can review and delete it promptly.",
    ],
  },
  {
    id: "international-transfers",
    number: "15",
    title: "International Data Transfers",
    paragraphs: [
      "Because modern cloud hosting, email delivery, and software APIs operate globally, limited personal information processed through this website or connected service providers may be transferred to or stored on servers outside India or your home country.",
      "Where such cross-border processing occurs, we seek to rely on reputable infrastructure providers and comply with applicable restrictions, safeguards, or government notifications in force under Indian law and other applicable jurisdictions.",
    ],
  },
  {
    id: "policy-changes",
    number: "16",
    title: "Changes to This Privacy Policy",
    paragraphs: [
      "We may update this Privacy Policy periodically as our services, legal identity, technology integrations, or regulatory requirements evolve. The revised version will be posted on this page with an updated 'Last Updated' date. Material changes affecting how existing data is processed will be communicated appropriately where required.",
    ],
  },
  {
    id: "contact-information",
    number: "17",
    title: "Contact Information",
    paragraphs: [
      "For privacy questions, data-access or correction requests, consent withdrawal, or grievances, please contact us using the configurable details below once finalized prior to public launch:",
    ],
    bullets: [
      `Entity Name: ${siteConfig.legal.entityName}`,
      `Grievance / Privacy Contact: ${siteConfig.legal.grievanceOfficer}`,
      `Privacy Email: ${siteConfig.legal.privacyEmail}`,
      `Registered Address: ${siteConfig.legal.registeredAddress}`,
    ],
  },
];

export const termsSections: LegalSection[] = [
  {
    id: "introduction-acceptance",
    number: "01",
    title: "Introduction and Acceptance of Terms",
    paragraphs: [
      `These Terms & Conditions govern your access to and use of this website operated by ${siteConfig.legal.entityName} (working brand name "${siteConfig.name}").`,
      "By browsing or using this website, you acknowledge and agree to these website-use terms. These website terms are distinct from, and do not replace, a signed project contract, master services agreement, or statement of work (SOW) governing paid client engagements.",
    ],
    callout:
      "Draft status: These Terms & Conditions are a starting operational template containing configurable business placeholders. Have them reviewed and finalized by a qualified lawyer before public commercial reliance.",
  },
  {
    id: "definitions",
    number: "02",
    title: "Definitions",
    paragraphs: ["For clarity throughout these terms:"],
    bullets: [
      `"Agency," "we," "us," or "our" refers to ${siteConfig.legal.entityName} (working brand "${siteConfig.name}").`,
      `"Website" refers to this web platform, its pages, content, designs, and interactive features.`,
      `"Visitor" or "you" refers to any individual or organization browsing or submitting inquiries through the Website.`,
      `"Client" refers to a business or individual that executes a separate written agreement or SOW with us for Services.`,
      `"Services" refers to digital growth and technology services described on the Website, including web development, SEO/GEO/AEO, graphic design and branding, AI automation, CRM development, ERP, and custom software.`,
    ],
  },
  {
    id: "website-usage",
    number: "03",
    title: "Website Usage",
    paragraphs: [
      "You agree to use this Website solely for lawful purposes and in a manner that does not infringe the rights of others, interfere with site availability, or compromise security.",
      "You may not attempt to probe, reverse-engineer, scrape at disruptive rates, transmit malicious code, submit automated spam through inquiry forms, or misrepresent your affiliation with any person or business.",
    ],
  },
  {
    id: "services-overview",
    number: "04",
    title: "Services Overview",
    paragraphs: [
      "Information published on this Website—including service descriptions, process outlines, demonstration concept studies, and insights articles—is provided for general informational purposes to help prospective clients understand our capabilities.",
      "Nothing on this Website constitutes a binding offer, guaranteed commercial outcome, or legal, financial, or technical compliance advice. Any service commitment arises only after mutual written agreement.",
    ],
  },
  {
    id: "service-agreements-scope",
    number: "05",
    title: "Service Agreements and Project Scope",
    paragraphs: [
      "All paid engagements are governed by an individual proposal, Statement of Work (SOW), or Master Services Agreement specifying exact deliverables, milestones, timelines, fees, revision allowances, acceptance criteria, and support boundaries.",
      "If any conflict arises between these general Website terms and a signed client agreement, the signed client agreement takes precedence for that engagement.",
    ],
  },
  {
    id: "pricing-payments",
    number: "06",
    title: "Pricing and Payments",
    paragraphs: [
      "Project pricing, retainers, taxes (such as GST where applicable), invoicing schedules, currency, and payment deadlines are stated individually in each written proposal or SOW.",
      "Third-party expenses—such as domain names, hosting infrastructure, paid fonts, stock assets, API usage charges, or SaaS subscriptions—are separate unless explicitly included in writing.",
    ],
  },
  {
    id: "client-responsibilities",
    number: "07",
    title: "Client Responsibilities",
    paragraphs: [
      "Timely project progress depends on clear collaboration. Clients are typically responsible for:",
    ],
    bullets: [
      "Providing accurate business facts, brand materials, approvals, and necessary account access on schedule.",
      "Confirming that all text, logos, photography, or datasets supplied to us are properly licensed and lawful to use.",
      "Designating a clear point of contact authorized to consolidate feedback and approve milestones.",
      "Reviewing legal policies, privacy disclosures, and industry-specific compliance obligations applicable to their business.",
    ],
  },
  {
    id: "timelines-deliverables",
    number: "08",
    title: "Project Timelines and Deliverables",
    paragraphs: [
      "Any estimated timelines shared before or during a project are good-faith schedules based on agreed scope and timely client feedback. Delays in approvals, missing content, third-party platform reviews, or unexpected integration changes may shift delivery dates accordingly.",
    ],
  },
  {
    id: "revisions-scope-changes",
    number: "09",
    title: "Revisions and Scope Changes",
    paragraphs: [
      "Each SOW defines included revision rounds and milestone sign-offs. Requests that fall outside the agreed scope—such as new features, additional pages, structural pivots, or extra automation integrations—are handled cleanly through a written change note outlining any cost and schedule impact before work proceeds.",
    ],
  },
  {
    id: "intellectual-property",
    number: "10",
    title: "Intellectual Property Rights",
    paragraphs: [
      "All original content displayed on this Website—including layout compositions, custom visual assets, 3D scenes, brand marks, copywriting, and source code—is owned by or licensed to the Agency and protected under applicable intellectual property laws.",
      "You may not copy, republish, resell, or create derivative works from this Website's content or brand identity without prior written permission.",
    ],
  },
  {
    id: "ownership-final-deliverables",
    number: "11",
    title: "Ownership of Final Deliverables",
    paragraphs: [
      "Subject to full and final payment of all applicable fees under a signed client agreement, ownership or agreed license rights to custom final deliverables created specifically for the Client transfer as stated in that SOW.",
      "Unless explicitly agreed otherwise in writing, the Agency retains ownership of pre-existing tools, boilerplate libraries, reusable code components, frameworks, internal methodologies, design systems, and unchosen concepts. Open-source libraries, commercial fonts, stock media, and third-party APIs remain governed by their respective licenses.",
    ],
  },
  {
    id: "third-party-tools",
    number: "12",
    title: "Third-Party Tools and Services",
    paragraphs: [
      "Projects commonly integrate external platforms such as hosting providers, cloud databases, payment gateways, CMS platforms, analytics services, AI model APIs, and workflow automation tools.",
      "Third-party providers may modify pricing, uptime, terms, or API behavior independently of us. The Agency is not responsible for outages, policy changes, security incidents, or deprecations originating from external platforms outside our direct control.",
    ],
  },
  {
    id: "content-accuracy",
    number: "13",
    title: "Website Content and Accuracy",
    paragraphs: [
      "We strive to keep all information on this Website clear, current, and accurate. Portfolio entries explicitly labeled 'Concept Study' are demonstration works illustrating visual and technical direction—not commissioned client projects or verified performance claims.",
      "We reserve the right to update, clarify, or remove Website content without prior notice.",
    ],
  },
  {
    id: "confidentiality",
    number: "14",
    title: "Confidentiality",
    paragraphs: [
      "Non-public business information, technical architectures, credentials, or strategic plans shared during a project are treated as confidential by both parties, subject to written confidentiality terms or NDAs signed for specific engagements. General inquiries submitted before a formal NDA should avoid disclosing highly sensitive trade secrets or raw credentials.",
    ],
  },
  {
    id: "warranties-disclaimers",
    number: "15",
    title: "Warranties and Disclaimers",
    paragraphs: [
      "This Website is provided on an 'as is' and 'as available' basis without warranties of uninterrupted availability, absolute error-free operation, or fitness for any particular purpose beyond what is expressly agreed in a signed SOW.",
      "IMPORTANT — Search & AI visibility disclaimer: Because traditional search engines, answer engines, and generative AI platforms continuously adjust opaque algorithms and ranking models, no agency can guarantee specific search rankings, traffic volumes, AI citations, leads, or revenue outcomes from SEO, GEO, AEO, design, or automation services.",
    ],
  },
  {
    id: "limitation-of-liability",
    number: "16",
    title: "Limitation of Liability",
    paragraphs: [
      "To the maximum extent permitted by applicable law, the Agency shall not be liable for any indirect, incidental, consequential, special, or punitive damages—including loss of profits, revenue, goodwill, business interruption, or third-party platform failures—arising from your use of this Website.",
      "For paid engagements, any liability caps or remedies are governed strictly by the terms set out in the executed client agreement or SOW.",
    ],
  },
  {
    id: "indemnification",
    number: "17",
    title: "Indemnification",
    paragraphs: [
      "To the extent permitted by applicable law, you agree to indemnify and hold harmless the Agency from reasonable claims, losses, or liabilities arising out of your unlawful use of this Website, infringement of third-party rights through materials you supply, or breach of these terms.",
    ],
  },
  {
    id: "termination",
    number: "18",
    title: "Termination",
    paragraphs: [
      "We may restrict or terminate access to this Website where reasonably necessary to protect security, prevent abuse, or comply with legal requirements.",
      "Termination rights, notice periods, kill fees, payment for work completed to date, and deliverable handoff rules for paid client projects are governed strictly by the applicable signed agreement or SOW.",
    ],
  },
  {
    id: "suspension-of-services",
    number: "19",
    title: "Suspension of Services",
    paragraphs: [
      "For ongoing client retainers or hosted work covered by an SOW, services may be temporarily paused in accordance with that agreement—for example, following material non-payment after written notice, security compromise risks, or requests to publish unlawful content.",
    ],
  },
  {
    id: "governing-law-jurisdiction",
    number: "20",
    title: "Governing Law and Jurisdiction",
    paragraphs: [
      `These Terms & Conditions are intended to be governed by the laws of India, with exclusive jurisdiction subject to the competent courts located in ${siteConfig.legal.jurisdiction}. Confirm the exact city and state with legal counsel prior to publication.`,
    ],
  },
  {
    id: "dispute-resolution",
    number: "21",
    title: "Dispute Resolution",
    paragraphs: [
      "If any concern or dispute arises in connection with this Website or a service engagement, both parties agree first to attempt good-faith informal resolution through written communication within a reasonable period before pursuing formal legal proceedings, subject to any arbitration or mediation clauses agreed in individual client contracts.",
    ],
  },
  {
    id: "changes-to-terms",
    number: "22",
    title: "Changes to These Terms",
    paragraphs: [
      "We may revise these Terms & Conditions from time to time to reflect service updates, operational practices, or legal developments. Updated versions take effect when posted on this page with a revised 'Last Updated' date. Continued use of the Website signifies acceptance of the updated Website terms.",
    ],
  },
  {
    id: "contact-information",
    number: "23",
    title: "Contact Information",
    paragraphs: [
      "Questions regarding these Terms & Conditions should be directed to the configurable legal contact details below once finalized prior to public launch:",
    ],
    bullets: [
      `Entity Name: ${siteConfig.legal.entityName}`,
      `Legal Inquiries Email: ${siteConfig.legal.legalEmail}`,
      `Registered Address: ${siteConfig.legal.registeredAddress}`,
    ],
  },
];
