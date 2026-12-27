"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  CheckCircle2,
  MessageSquareText,
  Mic,
  PhoneCall,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import type { AiDemoMode } from "@/data/ai";
import { cn } from "@/lib/cn";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SAMPLE_PROMPTS = [
  "What are your business hours?",
  "Can I book a consultation?",
  "How does pricing work?",
  "Can I speak to a human?",
] as const;

function getSimulatedReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("hour") || q.includes("open") || q.includes("time")) {
    return "Sample reply: Our team responds Monday to Saturday, 9:30 AM – 6:30 PM IST. After-hours messages are logged cleanly with full context for next-morning follow-up.";
  }
  if (q.includes("book") || q.includes("appointment") || q.includes("consult")) {
    return "Sample reply: Happy to help set up a consultation. In a live deployment, I would capture your preferred day/time and service type, then send the structured request straight to your calendar queue.";
  }
  if (q.includes("price") || q.includes("cost") || q.includes("quote")) {
    return "Sample reply: I never invent pricing. Every estimate is prepared by a real team member based on your scope—please share your email and goals so we can route your request accurately.";
  }
  if (q.includes("human") || q.includes("person") || q.includes("team") || q.includes("agent")) {
    return "Sample reply: Passing this thread to a teammate now along with a short summary of your question so you don't have to repeat yourself.";
  }
  return "Sample reply: In a live setup, I would answer strictly from your approved FAQs and service docs, capture enquiry details if needed, and escalate anything nuanced straight to your team.";
}

const VOICE_SCRIPT = [
  {
    speaker: "Assistant",
    label: "Greeting",
    text: "Hello, thank you for calling [Your Business]. I'm an automated receptionist preview. How can I help you today?",
  },
  {
    speaker: "Caller",
    label: "Enquiry",
    text: "Hi, I wanted to check if you offer evening consultations this week.",
  },
  {
    speaker: "Assistant",
    label: "Intake",
    text: "Our evening slots typically depend on advisor availability. May I take your name and preferred day so our team can confirm by callback or message?",
  },
  {
    speaker: "Caller",
    label: "Details",
    text: "Yes, Thursday after 5 PM works best.",
  },
  {
    speaker: "Summary",
    label: "Handoff Logged",
    text: "Intent: Consultation request · Preferred window: Thursday after 5:00 PM · Action: Queued for front-desk confirmation.",
  },
] as const;

const DAYS = ["Thu, 24 Dec", "Fri, 25 Dec", "Mon, 28 Dec"] as const;
const SLOTS = ["10:30 AM", "2:00 PM", "4:30 PM"] as const;
const SERVICES = ["Discovery Call", "Product Walkthrough", "Support Review"] as const;

export function AiInteractiveDemo({
  initialMode = "chat",
  compact = false,
}: {
  initialMode?: AiDemoMode;
  compact?: boolean;
}) {
  const [mode, setMode] = useState<AiDemoMode>(initialMode);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Welcome to the simulated chat preview. Pick a sample prompt below or type a question to see how a guarded business assistant responds.",
    },
  ]);
  const [input, setInput] = useState("");

  // Appointment state
  const [day, setDay] = useState<string>(DAYS[0]);
  const [slot, setSlot] = useState<string>(SLOTS[1]);
  const [svc, setSvc] = useState<string>(SERVICES[0]);
  const [apptSubmitted, setApptSubmitted] = useState(false);

  // Voice script state
  const [voiceStep, setVoiceStep] = useState(1);

  const sendChat = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: trimmed },
      { role: "assistant", text: getSimulatedReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_24px_64px_-36px_rgba(15,23,42,0.16)]">
      {/* Top window bar + honest simulation notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8F9FB] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0D0F12] text-[#D1F033]">
            <Sparkles size={13} />
          </span>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-800">
            Interactive AI Preview
          </span>
        </div>
        <span className="rounded-full border border-[#D8E79A] bg-[#F5FBE0] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#354400]">
          Simulated Browser Demo · Not Live Network
        </span>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
        {(
          [
            { id: "chat", label: "Chat Assistant", icon: MessageSquareText },
            { id: "appointment", label: "Appointment Flow", icon: CalendarCheck },
            { id: "voice", label: "Voice Call Flow", icon: PhoneCall },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-[#0D0F12] text-white"
                  : "bg-[#F4F6F9] text-slate-700 hover:bg-slate-200/80"
              )}
            >
              <Icon size={13} className={active ? "text-[#D1F033]" : "text-slate-500"} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className={cn(compact ? "p-4 sm:p-5" : "p-5 sm:p-6")}>
        <AnimatePresence mode="wait">
          {mode === "chat" ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <div className="max-h-[260px] space-y-2.5 overflow-y-auto rounded-2xl border border-slate-200 bg-[#F8F9FB] p-4">
                {messages.map((msg, i) => (
                  <div
                    key={`${msg.role}-${i}`}
                    className={cn(
                      "flex",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <p
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]",
                        msg.role === "user"
                          ? "bg-[#0D0F12] text-white"
                          : "border border-slate-200 bg-white text-slate-800"
                      )}
                    >
                      {msg.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendChat(prompt)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-medium text-slate-700 transition-colors hover:border-[#0D0F12] hover:text-slate-950"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChat(input);
                }}
                className="flex gap-2"
              >
                <label htmlFor="ai-demo-chat-input" className="sr-only">
                  Try a sample message
                </label>
                <input
                  id="ai-demo-chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a sample customer question..."
                  className="min-w-0 flex-1 rounded-full border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-xs text-slate-950 placeholder:text-slate-400 focus:border-[#0D0F12] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D1F033]/50 sm:text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D1F033] text-[#050505] transition-colors hover:bg-[#E2FA6B]"
                  aria-label="Send sample message"
                >
                  <Send size={15} />
                </button>
              </form>
            </motion.div>
          ) : null}

          {mode === "appointment" ? (
            <motion.div
              key="appointment"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {apptSubmitted ? (
                <div className="rounded-2xl border border-[#D8E79A] bg-[#F5FBE0] p-5 text-slate-900">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#465A00]" />
                    <div>
                      <p className="font-display text-base font-semibold">
                        Simulated Booking Request Created
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        <strong>{svc}</strong> requested for <strong>{day}</strong> at{" "}
                        <strong>{slot}</strong>. (No real calendar invite was sent—this
                        previews the intake summary handed to your team.)
                      </p>
                      <button
                        type="button"
                        onClick={() => setApptSubmitted(false)}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 hover:border-slate-900"
                      >
                        <RotateCcw size={12} /> Try again
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#F8F9FB] p-4 sm:p-5">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      1. Appointment Type
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SERVICES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSvc(item)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                            svc === item
                              ? "border-[#0D0F12] bg-[#0D0F12] text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                          )}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      2. Preferred Day (Sample)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {DAYS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDay(d)}
                          className={cn(
                            "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                            day === d
                              ? "border-[#8DAD00] bg-[#F5FBE0] text-[#354400]"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                          )}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      3. Time Slot (Sample)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {SLOTS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSlot(t)}
                          className={cn(
                            "rounded-xl border px-3 py-1.5 font-mono text-xs transition-colors",
                            slot === t
                              ? "border-[#0D0F12] bg-[#0D0F12] text-[#D1F033]"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setApptSubmitted(true)}
                    className="btn-lime inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D1F033] px-5 py-2.5 text-xs font-semibold text-[#050505]"
                  >
                    Preview Intake Summary
                  </button>
                </div>
              )}
            </motion.div>
          ) : null}

          {mode === "voice" ? (
            <motion.div
              key="voice"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0D0F12] px-4 py-3 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D1F033] text-[#050505]">
                    <Mic size={16} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold">
                      Call Flow Transcript Simulation
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Not connected to a live phone line
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#D1F033]">
                  {voiceStep}/{VOICE_SCRIPT.length}
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#F8F9FB] p-4">
                {VOICE_SCRIPT.slice(0, voiceStep).map((line, i) => (
                  <div
                    key={`${line.speaker}-${i}`}
                    className={cn(
                      "rounded-xl border p-3 text-xs leading-relaxed",
                      line.speaker === "Summary"
                        ? "border-[#D8E79A] bg-[#F5FBE0] text-[#283300]"
                        : line.speaker === "Caller"
                          ? "border-slate-200 bg-white text-slate-800"
                          : "border-slate-800 bg-[#0D0F12] text-white"
                    )}
                  >
                    <p
                      className={cn(
                        "mb-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em]",
                        line.speaker === "Summary"
                          ? "text-[#465A00]"
                          : line.speaker === "Caller"
                            ? "text-slate-500"
                            : "text-[#D1F033]"
                      )}
                    >
                      {line.speaker} · {line.label}
                    </p>
                    <p>{line.text}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setVoiceStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  <RotateCcw size={12} /> Restart
                </button>
                <button
                  type="button"
                  disabled={voiceStep >= VOICE_SCRIPT.length}
                  onClick={() => setVoiceStep((s) => Math.min(VOICE_SCRIPT.length, s + 1))}
                  className="btn-lime inline-flex items-center gap-1.5 rounded-full bg-[#D1F033] px-5 py-2 text-xs font-semibold text-[#050505] disabled:opacity-45"
                >
                  {voiceStep >= VOICE_SCRIPT.length ? "End of Transcript" : "Next Call Step →"}
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
