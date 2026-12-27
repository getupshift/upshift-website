import { AiServiceTemplate } from "@/components/ai/AiServiceTemplate";
import { aiServices } from "@/data/ai";
import { buildMetadata } from "@/lib/metadata";

const service = aiServices.find((s) => s.slug === "appointment-assistants")!;

export const metadata = buildMetadata({
  title: service.seoTitle,
  description: service.seoDescription,
  path: service.href,
  keywords: service.keywords,
});

export default function AppointmentAssistantsPage() {
  return <AiServiceTemplate service={service} />;
}
