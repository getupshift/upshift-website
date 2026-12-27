import { StudioServiceTemplate } from "@/components/studio/StudioServiceTemplate";
import { studioServices } from "@/data/studio";
import { buildMetadata } from "@/lib/metadata";

const service = studioServices.find((s) => s.slug === "website-development")!;

export const metadata = buildMetadata({
  title: service.seoTitle,
  description: service.seoDescription,
  path: service.href,
  keywords: service.keywords,
});

export default function WebsiteDevelopmentPage() {
  return <StudioServiceTemplate service={service} />;
}
