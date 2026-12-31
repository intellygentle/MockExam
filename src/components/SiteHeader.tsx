"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";

const navLinks = [
  { href: "/practice", label: "Practice" },
  { href: "/study", label: "Study" },
  { href: "/recall", label: "Notes & Recall" },
  { href: "/dashboard", label: "Progress" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header data-site-header className="sticky top-3 z-50 mb-8">
      <div className="clay-surface flex flex-col gap-4 px-4 py-3 sm:px-5 md:flex-row md:items-center md:justify-between">
        <Link
          href="/"
          className="group flex min-h-11 items-center gap-3 rounded-2xl transition-transform hover:-translate-y-0.5"
          aria-label="Scholars Arena home"
        >
          <span className="clay-logo relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.1rem] text-ink-950">
            <BookOpen size={25} strokeWidth={2.4} aria-hidden="true" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-ink-950 bg-aurora-mint" />
          </span>
          <span>
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.28em] text-white/45">
              Practice makes perfect
            </span>
            <span className="block font-display text-[1.35rem] font-extrabold leading-tight tracking-tight text-white">
              Scholars <span className="text-gradient-gold">Arena</span>
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2"
        >
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 w-full shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2 py-2 text-[10px] font-extrabold uppercase tracking-[0.09em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-policeGold sm:w-auto sm:px-3.5 sm:text-[11px] sm:tracking-[0.11em] ${
                  active
                    ? "clay-nav-active text-ink-950"
                    : "text-white/65 hover:-translate-y-0.5 hover:bg-white/10 hover:text-policeGold"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/drill"
            aria-current={pathname.startsWith("/drill") ? "page" : undefined}
            className="btn-gold ml-0 min-h-11 w-full px-2 py-2 text-[10px] uppercase tracking-[0.09em] sm:ml-1 sm:w-auto sm:px-4 sm:text-[11px] sm:tracking-[0.11em]"
          >
            <Sparkles size={14} aria-hidden="true" /> Drill
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}