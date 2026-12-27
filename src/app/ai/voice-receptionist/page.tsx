import { AiServiceTemplate } from "@/components/ai/AiServiceTemplate";
import { aiServices } from "@/data/ai";
import { buildMetadata } from "@/lib/metadata";

const service = aiServices.find((s) => s.slug === "voice-receptionist")!;

export const metadata = buildMetadata({
  title: service.seoTitle,
  description: service.seoDescription,
  path: service.href,
  keywords: service.keywords,
});

export default function VoiceReceptionistPage() {
  return <AiServiceTemplate service={service} />;
}
