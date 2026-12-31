import "@/styles/globals.css";
import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { Nunito, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import SiteHeader from "@/components/SiteHeader";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-nunito",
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${jakarta.variable}`}>
      <body className="relative min-h-dvh overflow-x-hidden font-sans text-white selection:bg-policeGold selection:text-ink-950">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-policeGold px-5 py-3 text-sm font-extrabold text-ink-950 shadow-clay transition focus:translate-y-0"
        >
          Skip to main content
        </a>

        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(0,64,203,0.34),transparent_38%),radial-gradient(circle_at_92%_14%,rgba(246,196,83,0.2),transparent_34%),radial-gradient(circle_at_50%_100%,rgba(125,255,196,0.1),transparent_42%),linear-gradient(180deg,#07101f_0%,#050b16_48%,#07111f_100%)]" />
          <div className="clay-orb absolute -left-24 top-20 h-[30rem] w-[30rem] rounded-full bg-aurora-cobalt/25 blur-[100px]" />
          <div className="clay-orb clay-orb-delayed absolute -right-28 top-[32rem] h-[26rem] w-[26rem] rounded-full bg-policeGold/15 blur-[110px]" />
          <div className="clay-orb absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-aurora-mint/10 blur-[120px]" />
        </div>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#122136",
              color: "#fff",
              border: "2px solid rgba(255,255,255,0.12)",
              boxShadow: "0 8px 0 #030812, 0 20px 42px rgba(0,0,0,0.45)",
              borderRadius: "18px",
              fontWeight: 700,
            },
          }}
        />

        <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pb-12 sm:px-6">
          <SiteHeader />

          <main id="main-content" className="w-full flex-1">{children}</main>

          <footer
            data-site-footer
            className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[10px] font-bold uppercase tracking-[0.24em] text-white/40 sm:flex-row"
          >
            <span>Scholars Arena · JSS3 &amp; SS3</span>
            <span className="text-white/30">Keep learning, stay curious, and have fun!</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
