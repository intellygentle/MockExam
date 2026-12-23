import "@/styles/globals.css";
import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { Inter, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Link from "next/link";
import { BookOpen, ArrowRight, Sparkles } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Scholars Arena — School Mock Exam",
  description:
    "Fun mock exam practice for JSS3 and SS3 students. Track your progress, earn badges, and ace your exams!",
};

const navLinks = [
  { href: "/practice", label: "Practice" },
  { href: "/study", label: "Study" },
  { href: "/recall", label: "Notes & Recall" },
  { href: "/dashboard", label: "Progress" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${jakarta.variable}`}>
      <body className="relative min-h-screen overflow-x-hidden bg-ink-950 font-sans text-white selection:bg-policeGold selection:text-ink-950">
        {/* Ambient background layers */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-ink-950">
          <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_15%_-10%,rgba(0,64,203,0.28),transparent_60%),radial-gradient(900px_520px_at_88%_8%,rgba(246,196,83,0.16),transparent_62%),radial-gradient(900px_700px_at_50%_110%,rgba(91,108,255,0.18),transparent_65%),linear-gradient(180deg,#050b16_0%,#070d18_55%,#050a13_100%)]" />
          <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_78%)]" />
          <div className="absolute left-[8%] top-24 h-[420px] w-[420px] rounded-full bg-aurora-cobalt/20 blur-[130px] animate-aurora" />
          <div className="absolute right-[4%] top-[420px] h-[360px] w-[360px] rounded-full bg-aurora-gold/10 blur-[130px] animate-aurora [animation-delay:-5s]" />
        </div>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "rgba(13,20,31,0.94)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.12)",
              backdropFilter: "blur(16px)",
              borderRadius: "14px",
            },
          }}
        />

        <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-12 sm:px-6">
          <header
            data-site-header
            className="sticky top-0 z-50 -mx-4 mb-8 border-b border-white/10 bg-ink-950/70 px-4 pt-4 pb-4 backdrop-blur-xl sm:-mx-6 sm:px-6"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <Link href="/" className="group flex items-center gap-3 transition-opacity hover:opacity-90">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-policeGold via-aurora-gold to-amber-600 text-ink-950 shadow-gold">
                  <BookOpen size={24} strokeWidth={2.2} />
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-aurora-mint shadow-[0_0_12px_rgba(125,255,196,0.9)]" />
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.42em] text-white/45">Practice Makes Perfect</p>
                  <h1 className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
                    Scholars <span className="text-gradient-gold">Arena</span>
                  </h1>
                </div>
              </Link>

              <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65 transition hover:bg-white/10 hover:text-policeGold sm:text-[11px]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/drill"
                  className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-policeGold via-amber-300 to-policeGold px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-950 shadow-gold transition hover:brightness-110 sm:text-[11px]"
                >
                  <Sparkles size={13} /> Drill <ArrowRight size={13} />
                </Link>
              </nav>
            </div>
          </header>

          <main className="w-full flex-1">{children}</main>

          <footer
            data-site-footer
            className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[0.3em] text-white/35 sm:flex-row"
          >
            <span>Scholars Arena · JSS3 &amp; SS3</span>
            <span className="text-white/25">Keep learning, stay curious, and have fun!</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
