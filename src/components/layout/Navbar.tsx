"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Menu,
  TrendingUp,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { siteConfig } from "@/config/site";
import { getServicesByCategory } from "@/data/services";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const mobileOpen = openForPath === pathname;
  const isLightPage = pathname.startsWith("/products");
  const aiServices = getServicesByCategory("AI & Automation");
  const engineeringServices = getServicesByCategory("Engineering");
  const growthServices = getServicesByCategory("Growth & Brand");

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openServicesMenu = () => {
    clearCloseTimer();
    setServicesOpen(true);
  };

  const scheduleCloseServicesMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setServicesOpen(false);
    }, 150);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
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
        setServicesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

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
            "relative mx-auto flex items-center justify-between transition-all duration-300",
            scrolled
              ? isLightPage
                ? "w-full rounded-full border border-slate-200/90 bg-white/92 px-4 py-2 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.18)] backdrop-blur-md sm:px-6 sm:py-2.5"
                : "w-full rounded-full border border-white/[0.11] bg-[#080908]/92 px-4 py-2 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.85)] backdrop-blur-md sm:px-6 sm:py-2.5"
              : isLightPage
                ? "w-full border-b border-slate-200/70 bg-white/85 px-4 py-3.5 backdrop-blur-md sm:px-8 sm:py-5 lg:px-12"
                : "w-full border-b border-transparent bg-gradient-to-b from-[#050505]/85 to-transparent px-4 py-3.5 sm:px-8 sm:py-5 lg:px-12"
          )}
        >
          {/* Left: Official UPSHIFT Logo Mark + Italic Wordmark */}
          <Link
            href="/"
            className={cn(
              "group flex items-center gap-2.5 focus-visible:outline-lime",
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
                "font-display text-[18px] font-bold italic tracking-[0.04em]",
                isLightPage ? "text-slate-950" : "text-ink"
              )}
            >
              {siteConfig.name}
            </span>
          </Link>

          {/* Middle: Desktop Nav Links + Services Mega-Dropdown */}
          <div className="hidden items-center gap-1 lg:flex">
            {siteConfig.nav.map((item) => {
              const active = isActive(item.href);

              if (item.label === "Services") {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={openServicesMenu}
                    onMouseLeave={scheduleCloseServicesMenu}
                    onFocus={openServicesMenu}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        scheduleCloseServicesMenu();
                      }
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setServicesOpen(false)}
                      aria-expanded={servicesOpen}
                      aria-haspopup="menu"
                      className={cn(
                        "relative inline-flex items-center gap-1 rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors duration-200",
                        isLightPage
                          ? active || servicesOpen
                            ? "text-slate-950"
                            : "text-slate-600 hover:text-slate-950"
                          : active || servicesOpen
                            ? "text-ink"
                            : "text-ink-muted hover:text-ink"
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-full border border-white/[0.1] bg-white/[0.06]"
                        />
                      ) : null}
                      <span className="relative z-10">{item.label}</span>
                      <ChevronDown
                        size={14}
                        className={cn(
                          "relative z-10 transition-transform duration-200",
                          servicesOpen && "rotate-180 text-lime"
                        )}
                      />
                    </Link>

                    {/* Dark Obsidian Services Mega-Dropdown */}
                    <AnimatePresence>
                      {servicesOpen ? (
                        <motion.div
                          role="menu"
                          aria-label="Services menu"
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          onMouseEnter={openServicesMenu}
                          onMouseLeave={scheduleCloseServicesMenu}
                          className="absolute left-1/2 top-full z-50 mt-3 w-[610px] -translate-x-1/2 overflow-hidden rounded-[24px] border border-white/[0.13] bg-[#0a0c0b]/98 p-6 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl"
                        >
                          {/* Subtle top chartreuse accent line */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/55 to-transparent"
                          />

                          <div className="grid grid-cols-2 gap-8">
                            {/* Column 1: AI & Automation */}
                            <div>
                              <p className="border-b border-white/[0.09] pb-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-lime">
                                AI &amp; Automation
                              </p>
                              <ul className="mt-3 space-y-1">
                                {aiServices.map((s) => (
                                  <li key={s.slug}>
                                    <Link
                                      role="menuitem"
                                      href={`/services/${s.slug}`}
                                      onClick={() => setServicesOpen(false)}
                                      className="group flex items-center justify-between rounded-xl px-2.5 py-2 text-[13.5px] font-medium text-ink/85 transition-colors hover:bg-white/[0.05] hover:text-lime"
                                    >
                                      <span>{s.title}</span>
                                      <ArrowUpRight
                                        size={13}
                                        className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                      />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Column 2: Engineering */}
                            <div>
                              <p className="border-b border-white/[0.09] pb-2.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-lime">
                                Engineering
                              </p>
                              <ul className="mt-3 space-y-1">
                                {engineeringServices.map((s) => (
                                  <li key={s.slug}>
                                    <Link
                                      role="menuitem"
                                      href={`/services/${s.slug}`}
                                      onClick={() => setServicesOpen(false)}
                                      className="group flex items-center justify-between rounded-xl px-2.5 py-2 text-[13.5px] font-medium text-ink/85 transition-colors hover:bg-white/[0.05] hover:text-lime"
                                    >
                                      <span>{s.title}</span>
                                      <ArrowUpRight
                                        size={13}
                                        className="opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                                      />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Bottom Growth & Overview Strip (matches reference layout) */}
                          <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.09] bg-[#060706] px-4 py-3">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
                              <TrendingUp size={15} className="shrink-0 text-lime" />
                              {growthServices.map((g, idx) => (
                                <span key={g.slug} className="inline-flex items-center gap-3">
                                  {idx > 0 ? (
                                    <span className="text-white/20">·</span>
                                  ) : null}
                                  <Link
                                    role="menuitem"
                                    href={`/services/${g.slug}`}
                                    onClick={() => setServicesOpen(false)}
                                    className="font-medium text-ink-muted transition-colors hover:text-lime"
                                  >
                                    {g.slug === "seo-geo-aeo"
                                      ? "SEO & Digital Growth (AEO & GEO)"
                                      : g.title}
                                  </Link>
                                </span>
                              ))}
                            </div>

                            <Link
                              role="menuitem"
                              href="/services"
                              onClick={() => setServicesOpen(false)}
                              className="group inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:text-lime"
                            >
                              <span>All Capabilities</span>
                              <ArrowRight
                                size={13}
                                className="transition-transform group-hover:translate-x-0.5"
                              />
                            </Link>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-[13.5px] font-medium transition-colors duration-200",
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
          <div className="hidden items-center gap-3.5 lg:flex">
            <Link
              href="/contact"
              className={cn(
                "text-[13.5px] font-medium whitespace-nowrap transition-colors duration-200",
                isLightPage
                  ? "text-slate-600 hover:text-slate-950"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              Let&apos;s Talk
            </Link>
            <Link
              href="/contact?intent=start-project"
              className="btn-lime inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-lime px-4 py-2.5 text-[13px] font-semibold text-[#050505] xl:px-5 xl:text-[13.5px]"
            >
              <span>Start a Project</span>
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
              "flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden",
              isLightPage
                ? "border-slate-200 bg-slate-50 text-slate-950 active:bg-slate-100"
                : "border-white/[0.12] bg-white/[0.04] text-ink active:bg-white/[0.08]"
            )}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      {/* Full-screen Mobile Menu with expandable Services list */}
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
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-40 flex h-[100dvh] flex-col justify-between overflow-y-auto overscroll-contain bg-[#050505] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.5rem))] sm:px-6 lg:hidden"
          >
            <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40" />

            <div className="relative z-10 flex flex-col gap-0.5">
              {siteConfig.nav.map((item, idx) => {
                const active = isActive(item.href);

                if (item.label === "Services") {
                  return (
                    <div key={item.href} className="border-b border-white/[0.08]">
                      <div className="flex items-center justify-between py-3.5">
                        <Link
                          href={item.href}
                          onClick={() => setOpenForPath(null)}
                          className={cn(
                            "font-display text-2xl font-medium tracking-tight transition-colors",
                            active ? "text-lime" : "text-ink"
                          )}
                        >
                          Services
                        </Link>
                        <button
                          type="button"
                          onClick={() => setMobileServicesOpen((prev) => !prev)}
                          aria-expanded={mobileServicesOpen}
                          aria-label="Toggle services submenu"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] text-ink-muted active:bg-white/[0.06]"
                        >
                          <ChevronDown
                            size={18}
                            className={cn(
                              "transition-transform",
                              mobileServicesOpen && "rotate-180 text-lime"
                            )}
                          />
                        </button>
                      </div>
                      {mobileServicesOpen ? (
                        <div className="space-y-4 pb-4 pl-2">
                          <div>
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                              AI &amp; Automation
                            </p>
                            <div className="flex flex-col">
                              {aiServices.map((s) => (
                                <Link
                                  key={s.slug}
                                  href={`/services/${s.slug}`}
                                  onClick={() => setOpenForPath(null)}
                                  className="py-2 text-[15px] text-ink-muted active:text-lime"
                                >
                                  {s.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                              Engineering
                            </p>
                            <div className="flex flex-col">
                              {engineeringServices.map((s) => (
                                <Link
                                  key={s.slug}
                                  href={`/services/${s.slug}`}
                                  onClick={() => setOpenForPath(null)}
                                  className="py-2 text-[15px] text-ink-muted active:text-lime"
                                >
                                  {s.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-lime">
                              Growth &amp; Brand
                            </p>
                            <div className="flex flex-col">
                              {growthServices.map((s) => (
                                <Link
                                  key={s.slug}
                                  href={`/services/${s.slug}`}
                                  onClick={() => setOpenForPath(null)}
                                  className="py-2 text-[15px] text-ink-muted active:text-lime"
                                >
                                  {s.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                }

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * idx, duration: 0.28 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpenForPath(null)}
                      className={cn(
                        "flex items-center justify-between border-b border-white/[0.08] py-3.5 font-display text-2xl font-medium tracking-tight transition-colors",
                        active ? "text-lime" : "text-ink hover:text-lime"
                      )}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-ink-subtle">
                        0{idx + 1}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            <div className="relative z-10 mt-8 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact?intent=start-project"
                  onClick={() => setOpenForPath(null)}
                  className="btn-lime inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-4 text-sm font-semibold text-[#050505]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setOpenForPath(null)}
                  className="inline-flex items-center justify-center rounded-full border border-white/[0.15] px-6 py-4 text-sm font-medium text-ink"
                >
                  Let&apos;s Talk
                </Link>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                {siteConfig.tagline}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
