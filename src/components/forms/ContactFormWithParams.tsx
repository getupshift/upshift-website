"use client";

import { useSearchParams } from "next/navigation";
import { normalizeDivision } from "@/lib/divisions";
import { ContactForm } from "./ContactForm";

export function ContactFormWithParams() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") ?? undefined;
  const divisionParam = normalizeDivision(searchParams.get("division")) ?? undefined;
  return <ContactForm defaultService={serviceParam} defaultDivision={divisionParam} />;
}
