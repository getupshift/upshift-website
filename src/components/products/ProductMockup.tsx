import Image from "next/image";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Clock,
  GitBranch,
  Inbox,
  Mail,
  MessageSquareText,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Webhook,
} from "lucide-react";
import type { ProductMockupVariant, ProductStatus } from "@/lib/products-shared";
import { cn } from "@/lib/cn";

interface ProductMockupProps {
  variant: ProductMockupVariant;
  status: ProductStatus;
  name: string;
  coverImageUrl?: string | null;
  compact?: boolean;
  className?: string;
}

export function ProductMockup({
  variant,
  status,
  name,
  coverImageUrl,
  compact = false,
  className,
}: ProductMockupProps) {
  const isConcept = status !== "live";

  if (coverImageUrl) {
    const isOptimizedHost =
      coverImageUrl.startsWith("/") ||
      coverImageUrl.includes("wlmbqpkniyctzgxxxdzu.supabase.co");
    return (
      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100",
          className
        )}
      >
        <Image
          src={coverImageUrl}
          alt={name}
          fill
          unoptimized={!isOptimizedHost}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 640px"
          className="object-cover"
        />
        {isConcept ? (
          <span className="absolute bottom-3 left-3 rounded-full border border-slate-900/10 bg-white/92 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-slate-700 shadow-sm backdrop-blur-sm">
            Concept Preview
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-slate-50 to-slate-100/80 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.22)]",
        compact ? "p-3.5 sm:p-4" : "p-4 sm:p-5",
        className
      )}
    >
      {/* Subtle light-mode grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.035)_1px,transparent_1px)] bg-[size:28px_28px]"
      />

      {/* Minimal app window chrome */}
      <div className="relative z-10 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.18)]">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
            <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
            <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
            <span className="ml-1.5 truncate font-mono text-[10px] font-medium text-slate-500">
              {name}
            </span>
          </div>
          {isConcept ? (
            <span className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-500">
              <span className="hidden sm:inline">Illustrative </span>Preview
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Active
            </span>
          )}
        </div>

        <div className={compact ? "p-3" : "p-4 sm:p-5"}>
          {variant === "chat" ? <ChatMockupBody compact={compact} /> : null}
          {variant === "reception" ? <ReceptionMockupBody compact={compact} /> : null}
          {variant === "automate" ? <AutomateMockupBody compact={compact} /> : null}
          {variant === "insights" ? <InsightsMockupBody compact={compact} /> : null}
          {variant === "generic" ? <GenericMockupBody compact={compact} name={name} /> : null}
        </div>
      </div>
    </div>
  );
}

function ChatMockupBody({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-1" : "sm:grid-cols-12")}>
      {!compact ? (
        <div className="space-y-2 border-b border-slate-100 pb-3 sm:col-span-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <Inbox size={13} className="text-slate-500" />
            <span>Queue</span>
          </div>
          {[
            { sender: "Web Inquiry", tag: "Qualified", active: true },
            { sender: "WhatsApp", tag: "Routing", active: false },
            { sender: "Pricing FAQ", tag: "Draft ready", active: false },
          ].map((item) => (
            <div
              key={item.sender}
              className={cn(
                "rounded-lg border px-2.5 py-2 transition-colors",
                item.active
                  ? "border-slate-900/15 bg-slate-900 text-white"
                  : "border-slate-100 bg-slate-50 text-slate-700"
              )}
            >
              <p className="truncate text-[11px] font-medium">{item.sender}</p>
              <p
                className={cn(
                  "mt-0.5 text-[9.5px]",
                  item.active ? "text-[#D1F033]" : "text-slate-400"
                )}
              >
                {item.tag}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <div className={cn("space-y-2.5", compact ? "" : "sm:col-span-8")}>
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-700">
            Hi — do you integrate with our existing CRM for lead routing?
          </div>
        </div>
        <div className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-[#0D0F12] px-3 py-2 text-[11px] leading-relaxed text-slate-100">
            <div className="mb-1 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#D1F033]">
              <Bot size={10} />
              <span>Knowledge-Grounded Draft</span>
            </div>
            Yes — qualified conversations can map directly to CRM fields and
            trigger an owner handoff with a concise summary.
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-[10.5px] text-emerald-900">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <UserCheck size={12} className="text-emerald-700" />
            Ready for human handoff · Context captured
          </span>
          <span className="font-mono text-[9.5px] text-emerald-700">Web → Sales</span>
        </div>
        {!compact ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
            <MessageSquareText size={12} className="text-slate-400" />
            <span className="flex-1 text-[10.5px] text-slate-400">
              Review reply or approve handoff…
            </span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#D1F033] text-[#050505]">
              <Send size={11} />
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ReceptionMockupBody({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-1" : "sm:grid-cols-12")}>
      <div className={cn("space-y-2.5", compact ? "" : "sm:col-span-6")}>
        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0D0F12] text-[#D1F033]">
                <PhoneCall size={12} />
              </span>
              Incoming Intake
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[9.5px] text-slate-500 border border-slate-200">
              After Hours
            </span>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600">
            &ldquo;Looking to book an initial consultation early next week, ideally
            Tuesday morning.&rdquo;
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9.5px] text-slate-600">
              Service: Consultation
            </span>
            <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9.5px] text-slate-600">
              Priority: Standard
            </span>
          </div>
        </div>

        {!compact ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10.5px] text-slate-600">
            <Clock size={12} className="text-slate-400" />
            <span>Staff summary queued for front-desk review</span>
          </div>
        ) : null}
      </div>

      <div className={cn("space-y-2", compact ? "" : "sm:col-span-6")}>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
          <CalendarCheck size={13} className="text-emerald-600" />
          <span>Suggested Slots</span>
        </div>
        {[
          { day: "Tue", time: "10:00 AM", state: "Selected" },
          { day: "Tue", time: "11:30 AM", state: "Open" },
          { day: "Wed", time: "09:30 AM", state: "Open" },
        ].map((slot) => (
          <div
            key={`${slot.day}-${slot.time}`}
            className={cn(
              "flex items-center justify-between rounded-lg border px-3 py-2 text-[11px]",
              slot.state === "Selected"
                ? "border-[#0D0F12] bg-[#0D0F12] text-white"
                : "border-slate-200 bg-white text-slate-700"
            )}
          >
            <span className="font-medium">
              {slot.day} · {slot.time}
            </span>
            <span
              className={cn(
                "font-mono text-[9.5px] uppercase tracking-[0.08em]",
                slot.state === "Selected" ? "text-[#D1F033]" : "text-slate-400"
              )}
            >
              {slot.state}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AutomateMockupBody({ compact }: { compact?: boolean }) {
  const nodes = [
    { label: "Trigger", title: "Web Form", icon: Webhook, tone: "bg-slate-900 text-[#D1F033]" },
    { label: "AI Step", title: "Classify Lead", icon: Sparkles, tone: "bg-blue-600 text-white" },
    { label: "Approval", title: "Owner Sign-off", icon: ShieldCheck, tone: "bg-amber-500 text-white" },
    { label: "Action", title: "CRM + Email", icon: Mail, tone: "bg-emerald-600 text-white" },
  ];

  return (
    <div className="space-y-3">
      <div className={cn("grid gap-2", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4")}>
        {nodes.map((node, idx) => {
          const Icon = node.icon;
          return (
            <div key={node.title} className="relative flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between">
                <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-lg", node.tone)}>
                  <Icon size={13} />
                </span>
                {idx < nodes.length - 1 && !compact ? (
                  <ArrowRight size={12} className="hidden text-slate-300 sm:block" />
                ) : null}
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  {node.label}
                </p>
                <p className="text-[11px] font-semibold text-slate-800">{node.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <GitBranch size={11} />
            Sample Run Trace
          </span>
          <span>Audit Log</span>
        </div>
        {[
          { step: "Payload validated & deduplicated", badge: "OK" },
          { step: "Intent tagged: Product Walkthrough", badge: "OK" },
          ...(compact ? [] : [{ step: "Notification dispatched to sales queue", badge: "OK" }]),
        ].map((line) => (
          <div
            key={line.step}
            className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-[10.5px] text-slate-700"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <CheckCircle2 size={11} className="shrink-0 text-emerald-600" />
              <span className="truncate">{line.step}</span>
            </span>
            <span className="font-mono text-[9.5px] text-emerald-700">{line.badge}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InsightsMockupBody({ compact }: { compact?: boolean }) {
  const bars = [34, 48, 42, 61, 56, 72, 68, 84];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Metric Slot A", note: "Pipeline" },
          { label: "Metric Slot B", note: "Response SLA" },
          { label: "Metric Slot C", note: "Conversion" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5"
          >
            <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
              {kpi.note}
            </p>
            <div className="mt-2 h-2.5 w-3/4 rounded bg-slate-200/90" />
            <div className="mt-1.5 h-1.5 w-1/2 rounded bg-slate-200/60" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <BarChart3 size={13} className="text-slate-600" />
            Trend Layout Preview
          </span>
          <span className="font-mono text-[9.5px] text-slate-400">No live data</span>
        </div>
        <div className={cn("flex items-end gap-2", compact ? "h-16" : "h-24")}>
          {bars.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1 h-full">
              <div
                style={{ height: `${h}%` }}
                className={cn(
                  "w-full rounded-t-md transition-all",
                  i === bars.length - 1 ? "bg-[#0D0F12]" : i >= 5 ? "bg-[#D1F033]" : "bg-slate-200"
                )}
              />
            </div>
          ))}
        </div>
      </div>

      {!compact ? (
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10.5px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Activity size={12} className="text-slate-500" />
            Scheduled weekly digest template
          </span>
          <span className="font-mono text-[9.5px] text-slate-500">Layout concept</span>
        </div>
      ) : null}
    </div>
  );
}

function GenericMockupBody({ compact, name }: { compact?: boolean; name: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-400">
            Workspace Module
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">{name}</p>
        </div>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D0F12] text-[#D1F033]">
          <Sparkles size={15} />
        </span>
      </div>
      <div className={cn("grid grid-cols-2 gap-2.5", compact ? "h-20" : "h-28")}>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="h-2 w-1/2 rounded bg-slate-200" />
          <div className="mt-3 h-2 w-full rounded bg-slate-100" />
          <div className="mt-2 h-2 w-4/5 rounded bg-slate-100" />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="h-2 w-2/3 rounded bg-slate-200" />
          <div className="mt-3 h-2 w-full rounded bg-[#D1F033]/50" />
          <div className="mt-2 h-2 w-3/4 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
