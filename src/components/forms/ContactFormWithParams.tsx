"use client";

import { useSearchParams } from "next/navigation";
import { ContactForm } from "./ContactForm";

export function ContactFormWithParams() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") ?? undefined;
  return <ContactForm defaultService={serviceParam} />;
}
