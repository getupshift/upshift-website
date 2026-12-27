"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Layers,
  Menu,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { DivisionSwitcher } from "@/components/layout/DivisionSwitcher";
import { siteConfig } from "@/config/site";
import {
  DIVISION_META,
  SPECIALIZED_DIVISIONS,
  getActiveDivision,
  isAutomateRoute,
  isLightRoute,
  type SpecializedDivisionId,
} from "@/lib/divisions";
import { studioServices } from "@/data/studio";
import { automateServices } from "@/data/automate";
import { aiServices } from "@/data/ai";
import { cn } from "@/lib/cn";

type NavItem = {
  label: string;
  href: string;
  dropdown?: "divisions" | "studio-services" | "automate-solutions" | "ai-solutions";
};

const PARENT_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Divisions", href: "/#divisions", dropdown: "divisions" },
  { label: "Products", href: "/products" },
  { label: "Work", href: "/work" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
];

const STUDIO_NAV: NavItem[] = [
  { label: "Studio Home", href: "/studio" },
  { label: "Services", href: "/studio#services", dropdown: "studio-services" },
  { label: "Work", href: "/studio#work" },
  { label: "Process", href: "/studio#process" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/studio#inquire" },
];

const AUTOMATE_NAV: NavItem[] = [
  { label: "Automate Home", href: "/automate" },
  { label: "Solutions", href: "/automate#solutions", dropdown: "automate-solutions" },
  { label: "Workflows", href: "/automate#workflows" },
  { label: "Integrations", href: "/automate#integrations" },
  { label: "Process", href: "/automate#process" },
  { label: "Contact", href: "/automate#inquire" },
];

const AI_NAV: NavItem[] = [
  { label: "AI Home", href: "/ai" },
  { label: "Solutions", href: "/ai#solutions", dropdown: "ai-solutions" },
  { label: "Products", href: "/ai#products" },
  { label: "How It Works", href: "/ai#how-it-works" },
  { label: "About", href: "/about" },
];

const DIVISION_ICONS: Record<SpecializedDivisionId, typeof Layers> = {
  studio: Layers,
  automate: Workflow,
  ai: Sparkles,
};

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [mobileSubOpen, setMobileSubOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const mobileOpen = openForPath === pathname;
  const activeDivision = getActiveDivision(pathname);
  const isLightPage = isLightRoute(pathname);
  const isSage = isAutomateRoute(pathname);
  const isDivisionRoute = activeDivision !== "parent";

  const navItems: NavItem[] =
    activeDivision === "studio"
      ? STUDIO_NAV
      : activeDivision === "automate"
        ? AUTOMATE_NAV
        : activeDivision === "ai"
          ? AI_NAV
          : PARENT_NAV;

  const rightCta =
    activeDivision === "studio"
      ? { label: "Start a Project", href: "/studio#inquire", secondary: null }
      : activeDivision === "automate"
        ? { label: "Automate My Business", href: "/automate#inquire", secondary: null }
        : activeDivision === "ai"
          ? { label: "Request Demo", href: "/ai#inquire", secondary: null }
          : {
              label: "Start a Project",
              href: "/contact?intent=start-project",
              secondary: { label: "Let's Talk", href: "/contact" },
            };

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMenu = (key: string) => {
    clearCloseTimer();
    setDropdownOpen(key);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setDropdownOpen(null);
    }, 160);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearCloseTimer();
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else {
      document.body.style.overflow = "";
      window.__lenis?.start();
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPath(null);
        setDropdownOpen(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    if (href === "/studio") return pathname === "/studio";
    if (href === "/automate") return pathname === "/automate";
    if (href === "/ai") return pathname === "/ai";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 sm:pt-3.5"
            : "px-0 pt-[env(safe-area-inset-top)]"
        )}
      >
        <nav
          aria-label="Primary navigation"
          className={cn(
            "relative mx-auto flex items-center justify-between gap-3 transition-all duration-300",
            scrolled
              ? isSage
                ? "w-full rounded-full border border-[#C8D4BD] bg-[#F1F5EC]/95 px-4 py-2 shadow-[0_12px_36px_-18px_rgba(17,26,20,0.16)] backdrop-blur-md sm:px-5 sm:py-2.5"
                : isLightPage
                  ? "w-full rounded-full border border-slate-200/95 bg-white/95 px-4 py-2 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.16)] backdrop-blur-md sm:px-5 sm:py-2.5"
                  : "w-full rounded-full border border-white/[0.11] bg-[#080908]/94 px-4 py-2 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.85)] backdrop-blur-md sm:px-5 sm:py-2.5"
              : isSage
                ? "w-full border-b border-[#CFD9C5] bg-[#F1F5EC]/92 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-4 lg:px-12"
                : isLightPage
                  ? "w-full border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-4 lg:px-12"
                  : "w-full border-b border-transparent bg-gradient-to-b from-[#050505]/90 to-transparent px-4 py-3.5 sm:px-8 sm:py-5 lg:px-12"
          )}
        >
          {/* Left: Official UPSHIFT Logo (always links to /) + Division Switcher on microsites */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className={cn(
                "group flex shrink-0 items-center gap-2.5 focus-visible:outline-lime",
                isLightPage ? "text-slate-950" : "text-ink"
              )}
              aria-label={`${siteConfig.name} home`}
            >
              {isLightPage ? (
                <span className="inline-flex h-8 items-center justify-center rounded-lg bg-[#0D0F12] px-2">
                  <BrandMark
                    height={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </span>
              ) : (
                <BrandMark
                  height={18}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              )}
              <span
                className={cn(
                  "font-display text-[17px] font-bold italic tracking-[0.04em] sm:text-[18px]",
                  isLightPage ? "text-slate-950" : "text-ink"
                )}
              >
                {siteConfig.name}
              </span>
            </Link>

            {isDivisionRoute ? (
              <div className="hidden items-center gap-3 xl:flex">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-5 w-px",
                    isLightPage ? "bg-slate-200" : "bg-white/[0.14]"
                  )}
                />
                <DivisionSwitcher
                  activeDivision={activeDivision}
                  theme={isLightPage ? "light" : "dark"}
                  surface={isSage ? "sage" : "default"}
                />
              </div>
            ) : null}
          </div>

          {/* Center: Links & Dropdowns */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => {
              const active = isActive(item.href);

              if (item.dropdown) {
                const isOpen = dropdownOpen === item.dropdown;
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => openMenu(item.dropdown!)}
                    onMouseLeave={scheduleClose}
                    onFocus={() => openMenu(item.dropdown!)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        scheduleClose();
                      }
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setDropdownOpen(null)}
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      className={cn(
                        "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-200 xl:text-[13.5px]",
                        isLightPage
                          ? active || isOpen
                            ? "text-slate-950"
                            : "text-slate-600 hover:text-slate-950"
                          : active || isOpen
                            ? "text-ink"
                            : "text-ink-muted hover:text-ink"
                      )}
                    >
                      <span className="relative z-10">{item.label}</span>
                      <ChevronDown
                        size={14}
                        className={cn(
                          "relative z-10 transition-transform duration-200",
                          isOpen &&
                            (isLightPage ? "rotate-180 text-[#465A00]" : "rotate-180 text-lime")
                        )}
                      />
                    </Link>

                    <AnimatePresence>
                      {isOpen ? (
                        <motion.div
                          role="menu"
                          aria-label={`${item.label} menu`}
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          onMouseEnter={() => openMenu(item.dropdown!)}
                          onMouseLeave={scheduleClose}
                          className={cn(
                            "absolute left-1/2 top-full z-50 mt-3 -translate-x-1/2 overflow-hidden rounded-[22px] border p-5 backdrop-blur-xl",
                            item.dropdown === "divisions" ? "w-[600px]" : "w-[360px]",
                            isLightPage
                              ? "border-slate-200 bg-white/98 text-slate-950 shadow-[0_28px_70px_-24px_rgba(15,23,42,0.22)]"
                              : "border-white/[0.13] bg-[#0a0c0b]/98 text-ink shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
                          )}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D1F033]/75 to-transparent"
                          />

                          {item.dropdown === "divisions" ? (
                            <>
                              <p
                                className={cn(
                                  "mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]",
                                  isLightPage ? "text-[#465A00]" : "text-lime"
                                )}
                              >
                                Three Specialized Divisions
                              </p>
                              <div className="grid grid-cols-3 gap-3">
                                {SPECIALIZED_DIVISIONS.map((divId) => {
                                  const meta = DIVISION_META[divId];
                                  const Icon = DIVISION_ICONS[divId];
                                  const divIsLight = meta.theme === "light";
                                  const divIsAutomate = divId === "automate";
                                  return (
                                    <Link
                                      key={divId}
                                      role="menuitem"
                                      href={meta.href}
                                      onClick={() => setDropdownOpen(null)}
                                      className={cn(
                                        "group flex flex-col justify-between rounded-2xl border p-4 transition-all",
                                        divIsAutomate
                                          ? "border-[#C8D4BD] bg-[#E8EFE1] text-[#111A14] hover:border-[#121C15]"
                                          : divIsLight
                                            ? "border-slate-200 bg-[#F4F6F9] text-slate-950 hover:border-[#0D0F12]"
                                            : "border-white/[0.12] bg-[#060706] text-ink hover:border-lime/60"
                                      )}
                                    >
                                      <div>
                                        <div className="flex items-center justify-between">
                                          <span
                                            className={cn(
                                              "flex h-8 w-8 items-center justify-center rounded-lg border",
                                              divIsAutomate
                                                ? "border-[#121C15]/15 bg-[#121C15] text-[#D1F033]"
                                                : divIsLight
                                                  ? "border-[#D8E79A] bg-[#F5FBE0] text-[#354400]"
                                                  : "border-lime/30 bg-lime/[0.08] text-lime"
                                            )}
                                          >
                                            <Icon size={15} />
                                          </span>
                                          <span
                                            className={cn(
                                              "font-mono text-[9px] uppercase tracking-[0.12em]",
                                              divIsAutomate
                                                ? "text-[#425448]"
                                                : divIsLight
                                                  ? "text-slate-500"
                                                  : "text-ink-subtle"
                                            )}
                                          >
                                            {divIsAutomate ? "Sage" : divIsLight ? "Light" : "Dark"}
                                          </span>
                                        </div>
                                        <p className="mt-3.5 font-display text-sm font-semibold">
                                          {meta.name}
                                        </p>
                                        <p
                                          className={cn(
                                            "mt-1 text-xs leading-relaxed",
                                            divIsAutomate
                                              ? "text-[#425448]"
                                              : divIsLight
                                                ? "text-slate-600"
                                                : "text-ink-muted"
                                          )}
                                        >
                                          {meta.menuDescription}
                                        </p>
                                      </div>
                                      <span
                                        className={cn(
                                          "mt-4 inline-flex items-center gap-1 text-[11.5px] font-semibold",
                                          divIsAutomate
                                            ? "text-[#111A14]"
                                            : divIsLight
                                              ? "text-[#354400]"
                                              : "text-lime"
                                        )}
                                      >
                                        Enter
                                        <ArrowRight
                                          size={12}
                                          className="transition-transform group-hover:translate-x-0.5"
                                        />
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                              <div
                                className={cn(
                                  "mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs",
                                  isLightPage
                                    ? "border-slate-200 bg-slate-50 text-slate-600"
                                    : "border-white/[0.08] bg-white/[0.02] text-ink-muted"
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  <Link
                                    role="menuitem"
                                    href="/services"
                                    onClick={() => setDropdownOpen(null)}
                                    className="font-medium hover:text-[#D1F033]"
                                  >
                                    All Capabilities
                                  </Link>
                                  <span className="opacity-30">·</span>
                                  <Link
                                    role="menuitem"
                                    href="/solutions"
                                    onClick={() => setDropdownOpen(null)}
                                    className="font-medium hover:text-[#D1F033]"
                                  >
                                    Solutions by Stage
                                  </Link>
                                  <span className="opacity-30">·</span>
                                  <Link
                                    role="menuitem"
                                    href="/blog"
                                    onClick={() => setDropdownOpen(null)}
                                    className="font-medium hover:text-[#D1F033]"
                                  >
                                    Blog
                                  </Link>
                                </div>
                                <Link
                                  role="menuitem"
                                  href="/#divisions"
                                  onClick={() => setDropdownOpen(null)}
                                  className={cn(
                                    "font-semibold",
                                    isLightPage ? "text-slate-950" : "text-ink hover:text-lime"
                                  )}
                                >
                                  Compare all →
                                </Link>
                              </div>
                            </>
                          ) : null}

                          {item.dropdown === "studio-services" ? (
                            <ul className="space-y-1">
                              {studioServices.map((s) => (
                                <li key={s.slug}>
                                  <Link
                                    role="menuitem"
                                    href={s.href}
                                    onClick={() => setDropdownOpen(null)}
                                    className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink/90 transition-colors hover:bg-white/[0.06] hover:text-lime"
                                  >
                                    <span>{s.title}</span>
                                    <ArrowUpRight
                                      size={14}
                                      className="opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                    />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          {item.dropdown === "automate-solutions" ? (
                            <ul className="space-y-1">
                              {automateServices.map((s) => (
                                <li key={s.slug}>
                                  <Link
                                    role="menuitem"
                                    href={s.href}
                                    onClick={() => setDropdownOpen(null)}
                                    className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[#111A14] transition-colors hover:bg-[#E8EFE1] hover:text-[#121C15]"
                                  >
                                    <span>{s.title}</span>
                                    <ArrowUpRight
                                      size={14}
                                      className="opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                    />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          {item.dropdown === "ai-solutions" ? (
                            <ul className="space-y-1">
                              {aiServices.map((s) => (
                                <li key={s.slug}>
                                  <Link
                                    role="menuitem"
                                    href={s.href}
                                    onClick={() => setDropdownOpen(null)}
                                    className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-[#F5FBE0] hover:text-[#354400]"
                                  >
                                    <span>{s.title}</span>
                                    <ArrowUpRight
                                      size={14}
                                      className="opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                    />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-200 xl:text-[13.5px]",
                    isLightPage
                      ? active
                        ? "text-slate-950"
                        : "text-slate-600 hover:text-slate-950"
                      : active
                        ? "text-ink"
                        : "text-ink-muted hover:text-ink"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className={cn(
                        "absolute inset-0 rounded-full border",
                        isLightPage
                          ? "border-slate-200 bg-slate-100"
                          : "border-white/[0.1] bg-white/[0.06]"
                      )}
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right: Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            {rightCta.secondary ? (
              <Link
                href={rightCta.secondary.href}
                className={cn(
                  "whitespace-nowrap text-[13px] font-medium transition-colors duration-200 xl:text-[13.5px]",
                  isLightPage
                    ? "text-slate-600 hover:text-slate-950"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                {rightCta.secondary.label}
              </Link>
            ) : null}
            <Link
              href={rightCta.href}
              className="btn-lime inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D1F033] px-4 py-2.5 text-[13px] font-semibold text-[#050505] xl:px-5"
            >
              <span>{rightCta.label}</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() =>
              setOpenForPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors lg:hidden",
              isLightPage
                ? "border-slate-200 bg-slate-50 text-slate-950 active:bg-slate-100"
                : "border-white/[0.12] bg-white/[0.04] text-ink active:bg-white/[0.08]"
            )}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      {/* Full-screen Mobile Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className={cn(
              "fixed inset-0 z-40 flex h-[100dvh] flex-col justify-between overflow-y-auto overscroll-contain px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.5rem))] sm:px-6 lg:hidden",
              isLightPage ? "bg-white text-slate-950" : "bg-[#050505] text-ink"
            )}
          >
            <div className="relative z-10 space-y-6">
              {/* Mobile Division Switcher */}
              <div
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border p-3",
                  isLightPage
                    ? "border-slate-200 bg-[#F4F6F9]"
                    : "border-white/[0.08] bg-white/[0.03]"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[10px] font-semibold uppercase tracking-[0.16em]",
                    isLightPage ? "text-slate-500" : "text-ink-subtle"
                  )}
                >
                  Division
                </span>
                <DivisionSwitcher
                  activeDivision={activeDivision}
                  theme={isLightPage ? "light" : "dark"}
                  surface={isSage ? "sage" : "default"}
                  compact
                  onNavigate={() => setOpenForPath(null)}
                />
              </div>

              <div className="flex flex-col gap-0.5">
                {navItems.map((item, idx) => {
                  const active = isActive(item.href);

                  if (item.dropdown) {
                    const subLinks =
                      item.dropdown === "divisions"
                        ? SPECIALIZED_DIVISIONS.map((id) => ({
                            label: DIVISION_META[id].name,
                            href: DIVISION_META[id].href,
                            sub: DIVISION_META[id].menuDescription,
                          }))
                        : item.dropdown === "studio-services"
                          ? studioServices.map((s) => ({ label: s.title, href: s.href, sub: undefined }))
                          : item.dropdown === "automate-solutions"
                            ? automateServices.map((s) => ({ label: s.title, href: s.href, sub: undefined }))
                            : aiServices.map((s) => ({ label: s.title, href: s.href, sub: undefined }));

                    return (
                      <div
                        key={item.label}
                        className={cn(
                          "border-b",
                          isLightPage ? "border-slate-200" : "border-white/[0.08]"
                        )}
                      >
                        <div className="flex items-center justify-between py-3">
                          <Link
                            href={item.href}
                            onClick={() => setOpenForPath(null)}
                            className="font-display text-2xl font-medium tracking-tight"
                          >
                            {item.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobileSubOpen((p) => !p)}
                            aria-expanded={mobileSubOpen}
                            aria-label={`Toggle ${item.label} submenu`}
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-full border",
                              isLightPage
                                ? "border-slate-200 text-slate-600"
                                : "border-white/[0.12] text-ink-muted"
                            )}
                          >
                            <ChevronDown
                              size={18}
                              className={cn("transition-transform", mobileSubOpen && "rotate-180")}
                            />
                          </button>
                        </div>
                        {mobileSubOpen ? (
                          <div className="space-y-1 pb-4 pl-2">
                            {subLinks.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setOpenForPath(null)}
                                className={cn(
                                  "block rounded-xl px-3 py-2 text-[15px]",
                                  isLightPage
                                    ? "text-slate-700 active:bg-slate-100"
                                    : "text-ink-muted active:bg-white/[0.05] active:text-lime"
                                )}
                              >
                                <span className="font-medium">{sub.label}</span>
                                {sub.sub ? (
                                  <span
                                    className={cn(
                                      "block text-xs",
                                      isLightPage ? "text-slate-500" : "text-ink-subtle"
                                    )}
                                  >
                                    {sub.sub}
                                  </span>
                                ) : null}
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenForPath(null)}
                      className={cn(
                        "flex items-center justify-between border-b py-3.5 font-display text-2xl font-medium tracking-tight transition-colors",
                        isLightPage
                          ? active
                            ? "border-slate-200 text-[#465A00]"
                            : "border-slate-200 text-slate-950"
                          : active
                            ? "border-white/[0.08] text-lime"
                            : "border-white/[0.08] text-ink"
                      )}
                    >
                      <span>{item.label}</span>
                      <span
                        className={cn(
                          "font-mono text-xs",
                          isLightPage ? "text-slate-400" : "text-ink-subtle"
                        )}
                      >
                        0{idx + 1}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                <Link
                  href="/services"
                  onClick={() => setOpenForPath(null)}
                  className={isLightPage ? "text-slate-600" : "text-ink-muted"}
                >
                  All Services
                </Link>
                <Link
                  href="/solutions"
                  onClick={() => setOpenForPath(null)}
                  className={isLightPage ? "text-slate-600" : "text-ink-muted"}
                >
                  Solutions
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setOpenForPath(null)}
                  className={isLightPage ? "text-slate-600" : "text-ink-muted"}
                >
                  Blog
                </Link>
                <Link
                  href="/products"
                  onClick={() => setOpenForPath(null)}
                  className={isLightPage ? "text-slate-600" : "text-ink-muted"}
                >
                  Products
                </Link>
              </div>
            </div>

            <div className="relative z-10 mt-8 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href={rightCta.href}
                  onClick={() => setOpenForPath(null)}
                  className="btn-lime inline-flex items-center justify-center gap-2 rounded-full bg-[#D1F033] px-6 py-4 text-sm font-semibold text-[#050505]"
                >
                  <span>{rightCta.label}</span>
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setOpenForPath(null)}
                  className={cn(
                    "inline-flex items-center justify-center rounded-full border px-6 py-4 text-sm font-medium",
                    isLightPage
                      ? "border-slate-300 text-slate-900"
                      : "border-white/[0.15] text-ink"
                  )}
                >
                  Let&apos;s Talk
                </Link>
              </div>
              <p
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.18em]",
                  isLightPage ? "text-slate-400" : "text-ink-subtle"
                )}
              >
                {siteConfig.tagline}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
