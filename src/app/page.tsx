"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ClayScholarArt from "@/components/ClayScholarArt";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  BrainCircuit,
  CheckCircle2,
  Crown,
  Edit3,
  GraduationCap,
  Layers,
  ListChecks,
  Lock,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Timer,
  Trophy,
  User,
  Zap,
} from "lucide-react";

const NICKNAME_KEY = "scholars-arena-name";
const SCHOOL_KEY = "scholars-arena-school";

function validateNickname(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!name) return "Enter a nickname to continue.";
  if (name.toLowerCase() === "anonymous") return 'Please use your own nickname, not "Anonymous".';
  if (name.length < 2) return "Nickname must be at least 2 characters.";
  if (name.length > 32) return "Nickname must be 32 characters or fewer.";
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._'-]*$/.test(name)) {
    return "Use letters, numbers, spaces, dots, hyphens or underscores.";
  }
  return null;
}

const toolkit = [
  {
    icon: ListChecks,
    title: "Mock Exam Practice",
    description:
      "Practice questions for JSS3 and SS3 with instant step-by-step explanations and mastery badges.",
    tag: "Instant explanations",
    accent: "from-sky-400/25 to-blue-500/10 text-sky-200 border-sky-400/25",
  },
  {
    icon: Timer,
    title: "Timed Drills",
    description:
      "Build speed under exam pressure with countdown clocks, topic stacks, per-card mastery and try-by-try analytics.",
    tag: "Speed + accuracy",
    accent: "from-policeGold/25 to-amber-500/10 text-amber-100 border-policeGold/25",
  },
  {
    icon: NotebookPen,
    title: "Subject Notes & Recall",
    description:
      "Read, hide, type and compare your answers with spaced review scheduling and retention tracking.",
    tag: "Active recall",
    accent: "from-violet-400/25 to-indigo-500/10 text-violet-200 border-violet-400/25",
  },
  {
    icon: BookOpen,
    title: "Study Materials",
    description:
      "Structured syllabus keypoints, formulas and definitions organised by level, subject and topic.",
    tag: "Organised syllabus",
    accent: "from-emerald-400/25 to-teal-500/10 text-emerald-200 border-emerald-400/25",
  },
  {
    icon: BarChart3,
    title: "Leaderboard & Progress",
    description:
      "See how you rank and review per-subject accuracy breakdowns across your saved nickname.",
    tag: "Real progress",
    accent: "from-rose-400/25 to-pink-500/10 text-rose-200 border-rose-400/25",
  },
  {
    icon: BrainCircuit,
    title: "Per-Student Analytics",
    description:
      "Every saved nickname gets accurate attempts, best score, average accuracy, time and full try history on every drill card.",
    tag: "Saved by nickname",
    accent: "from-cyan-400/25 to-sky-500/10 text-cyan-200 border-cyan-400/25",
  },
];

const milestones = [
  { label: "Rising Star", icon: Star, rule: "Score 10+ points in a practice run", tone: "text-amber-200" },
  { label: "Bookworm", icon: BookOpen, rule: "Score 50+ points in a practice run", tone: "text-emerald-200" },
  { label: "Brain Box", icon: Brain, rule: "Build a 5-answer streak", tone: "text-sky-200" },
  { label: "Quiz Master", icon: Trophy, rule: "Finish a practice run at 60%+", tone: "text-policeGold" },
  { label: "Top Performer", icon: Crown, rule: "Finish a practice run at 90%+", tone: "text-rose-200" },
];

const facts = [
  { icon: GraduationCap, label: "2 exam levels: JSS3 & SS3" },
  { icon: Award, label: "5 achievement badges" },
  { icon: Timer, label: "Mock practice + timed drills" },
  { icon: BrainCircuit, label: "Notes, active recall & retention" },
];

export default function HomePage() {
  const router = useRouter();
  const [savedName, setSavedName] = useState("");
  const [savedSchool, setSavedSchool] = useState("");
  const [nickname, setNickname] = useState("");
  const [school, setSchool] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const stored = (localStorage.getItem(NICKNAME_KEY) || "").trim();
    const storedSchool = localStorage.getItem(SCHOOL_KEY) || "";
    if (stored && !validateNickname(stored)) {
      setSavedName(stored);
      setSavedSchool(storedSchool);
      setNickname(stored);
      setSchool(storedSchool);
    } else if (stored) {
      localStorage.removeItem(NICKNAME_KEY);
    }
  }, []);

  const handleEnter = (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const clean = nickname.trim().replace(/\s+/g, " ");
    const cleanSchool = school.trim();
    const problem = validateNickname(clean);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError("");
    localStorage.setItem(NICKNAME_KEY, clean);
    localStorage.setItem(SCHOOL_KEY, cleanSchool);
    setSavedName(clean);
    setSavedSchool(cleanSchool);
    router.push("/drill");
  };

  return (
    <div className="relative space-y-20 pb-10 sm:space-y-28">
      {/* ── HERO ── */}
      <section className="relative pt-4 sm:pt-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.04fr] lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-7"
          >
            <div className="clay-chip">
              <Sparkles size={14} aria-hidden="true" /> JSS3 &amp; SS3 · WAEC · NECO
            </div>

            <h1 className="max-w-xl font-display text-5xl font-black leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl">
              Explore.
              <br />
              Master <span className="text-gradient-gold">skills.</span>
            </h1>

            <p className="max-w-xl text-base font-medium leading-relaxed text-white/65 sm:text-lg">
              Practice past questions, run timed drills, read structured notes, and lock
              learning in with active recall — all in one playful arena built for Nigerian
              secondary school scholars.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/practice" className="btn-gold w-full sm:w-auto">
                Start practicing <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/drill" className="btn-ghost w-full sm:w-auto">
                <Zap size={17} className="text-policeGold" aria-hidden="true" /> Open the Arena
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-white/50">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" aria-hidden="true" /> No password
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" aria-hidden="true" /> Saved nickname login
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" aria-hidden="true" /> Progress tied to you
              </span>
            </div>
          </motion.div>

          {/* 3D hero stage + nickname login */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="space-y-5"
          >
            <div className="clay-scene p-3 sm:p-4">
              <div className="pointer-events-none absolute left-5 top-5 z-10">
                <span className="clay-chip">
                  <Sparkles size={13} aria-hidden="true" /> Learn in 3D
                </span>
              </div>
              <div className="pointer-events-none absolute right-5 top-7 z-10 hidden sm:block">
                <span className="clay-card-soft inline-flex items-center gap-2 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-200">
                  <Target size={13} aria-hidden="true" /> Notes · Drills · Recall
                </span>
              </div>
              <div className="relative mx-auto h-[350px] w-full max-w-[520px] sm:h-[410px]">
                <ClayScholarArt />
              </div>
              <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">
                <span className="clay-chip border-emerald-400/20 bg-emerald-400/10 text-emerald-100">
                  <CheckCircle2 size={13} aria-hidden="true" /> Practice that sticks
                </span>
              </div>
            </div>

            <div className="clay-surface relative overflow-hidden p-5 sm:p-6">
              <div className="absolute inset-x-8 top-0 h-px aurora-line" />
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="section-eyebrow">Your nickname · your login</p>
                  <h2 className="mt-1 font-heading text-xl font-extrabold text-white">
                    {savedName && !editing ? "Welcome back, scholar" : "Save & enter"}
                  </h2>
                </div>
                <div className="clay-icon h-11 w-11 rounded-2xl text-policeGold">
                  {savedName && !editing ? <ShieldCheck size={20} aria-hidden="true" /> : <User size={20} aria-hidden="true" />}
                </div>
              </div>

              {savedName && !editing ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-policeGold/20 bg-policeGold/5 p-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-policeGold to-amber-500 font-bold text-ink-950">
                      {savedName[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{savedName}</p>
                      <p className="truncate text-[11px] text-white/45">
                        {savedSchool || "Nickname saved on this device"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Link href="/drill" className="btn-gold flex-1 py-2.5 text-xs sm:text-sm">
                      Continue to the Arena <ArrowRight size={15} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => { setEditing(true); setError(""); }}
                      className="btn-ghost px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <Edit3 size={14} /> Change
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnter} className="space-y-3">
                  <div>
                    <label htmlFor="home-nickname" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      Your nickname
                    </label>
                    <input
                      id="home-nickname"
                      type="text"
                      value={nickname}
                      onChange={(e) => { setNickname(e.target.value); if (error) setError(""); }}
                      placeholder="e.g. Adaora_SS3"
                      maxLength={32}
                      autoComplete="nickname"
                      className="clay-input px-4 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="home-school" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
                      School <span className="normal-case tracking-normal text-white/30">(optional)</span>
                    </label>
                    <input
                      id="home-school"
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Your school"
                      maxLength={80}
                      autoComplete="organization"
                      className="clay-input px-4 py-3 text-sm"
                    />
                  </div>
                  {error && (
                    <p role="alert" className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                      {error}
                    </p>
                  )}
                  <button type="submit" disabled={saving || !nickname.trim()} className="btn-gold w-full py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40">
                    {saving ? "Entering…" : "Save & Enter"} <ArrowRight size={16} />
                  </button>
                  {savedName && (
                    <button
                      type="button"
                      onClick={() => { setEditing(false); setNickname(savedName); setSchool(savedSchool); setError(""); }}
                      className="w-full text-center text-[11px] font-semibold text-white/40 transition hover:text-white/70"
                    >
                      Cancel
                    </button>
                  )}
                  <p className="text-center text-[10px] leading-relaxed text-white/35">
                    No password. Your nickname is your login and keeps your progress together on this device.
                  </p>
                </form>
              )}
            </div>

            {/* Arena preview card (illustrative product UI, no live stats) */}
            <div className="clay-card-soft relative overflow-hidden p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-emerald-200">
                  <Target size={11} aria-hidden="true" /> Arena preview
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/45">
                  <Timer size={12} className="text-policeGold" aria-hidden="true" /> Timed drill
                </span>
              </div>
              <p className="rounded-2xl border border-white/10 bg-[#060e1b] p-3.5 font-mono text-xs leading-relaxed text-white/80 shadow-[inset_3px_4px_9px_rgba(0,0,0,0.5)]">
                If y = 3x² − 4x + 7, find dy/dx at x = 2.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="clay-card-soft rounded-2xl px-3 py-2 text-white/65">A. 6</div>
                <div className="flex items-center justify-between rounded-2xl border-2 border-emerald-400/30 bg-emerald-400/10 px-3 py-2 font-bold text-emerald-200 shadow-[inset_2px_2px_0_rgba(255,255,255,0.08),0_4px_0_#052117]">
                  B. 8 <CheckCircle2 size={13} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/55">
                  <BrainCircuit size={11} className="text-sky-300" aria-hidden="true" /> Instant explanation
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/55">
                  <Layers size={11} className="text-policeGold" aria-hidden="true" /> Try history
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/55">
                  <Trophy size={11} className="text-emerald-300" aria-hidden="true" /> Card mastery
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Real product facts strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="clay-card-soft flex items-center gap-3 rounded-[1.35rem] px-4 py-3.5"
            >
              <span className="clay-icon h-9 w-9 shrink-0 rounded-xl text-policeGold">
                <fact.icon size={17} aria-hidden="true" />
              </span>
              <span className="text-xs font-bold text-white/75">{fact.label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── TOOLKIT ── */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="section-eyebrow">The Arena Toolkit</p>
          <h2 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
            Everything required for exam mastery
          </h2>
          <p className="text-sm font-medium leading-relaxed text-white/60 sm:text-base">
            Designed around how high-scoring candidates revise: rapid diagnostics, timed
            execution, and active memory recall.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {toolkit.map((item, index) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="clay-card group overflow-hidden p-5 transition-all duration-200 hover:-translate-y-2 hover:border-policeGold/25"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className={`clay-icon h-12 w-12 rounded-2xl border bg-gradient-to-br ${item.accent}`}>
                  <item.icon size={21} aria-hidden="true" />
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/45">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-heading text-lg font-extrabold text-white">{item.title}</h3>
              <p className="mt-2 text-xs font-medium leading-relaxed text-white/60">{item.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ── TRACKS ── */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Link
          href="/practice?level=jss3"
          className="clay-track-panel group p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-400/15 blur-3xl transition group-hover:bg-emerald-400/25" />
          <span className="clay-chip border-emerald-400/25 bg-emerald-400/10 text-emerald-200">Junior Secondary</span>
          <h3 className="mt-5 font-display text-3xl font-black text-white">JSS3 — Basic Education</h3>
          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-white/60">
            Build rock-solid fundamentals across Mathematics, English Studies, Basic Science,
            and Civic Education for BECE success.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-200 transition group-hover:gap-3">
            Explore JSS3 Track <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>

        <Link
          href="/practice?level=ss3"
          className="clay-track-panel group p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-policeGold/15 blur-3xl transition group-hover:bg-policeGold/25" />
          <span className="clay-chip">Senior Secondary</span>
          <h3 className="mt-5 font-display text-3xl font-black text-white">SS3 — WAEC &amp; NECO</h3>
          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-white/60">
            High-stakes exam preparation with past-question banks, timed objective drills,
            and structured revision notes.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-policeGold transition group-hover:gap-3">
            Explore SS3 Track <ArrowRight size={15} aria-hidden="true" />
          </span>
        </Link>
      </section>

      {/* ── MILESTONES ── */}
      <section className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="section-eyebrow">Scholar Milestones</p>
            <h2 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Earn 5 Achievement Badges
            </h2>
            <p className="text-sm font-medium leading-relaxed text-white/60">
              Badges unlock automatically as you practice — based on your points, streaks,
              and accuracy.
            </p>
          </div>
          <Link href="/practice" className="btn-ghost w-fit text-xs">
            Start a practice run <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {milestones.map((badge, index) => (
            <motion.div
              key={badge.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="clay-card-soft relative overflow-hidden rounded-[1.45rem] p-4 text-center transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="clay-icon mx-auto mb-3 h-12 w-12 rounded-full border-policeGold/25 bg-gradient-to-br from-policeGold/25 to-amber-600/10">
                <badge.icon size={19} className={badge.tone} aria-hidden="true" />
              </div>
              <h3 className="font-heading text-sm font-extrabold text-white">{badge.label}</h3>
              <p className="mt-1.5 text-[10px] font-medium leading-relaxed text-white/50">{badge.rule}</p>
              <Lock size={11} className="absolute right-3 top-3 text-white/15" aria-hidden="true" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="clay-surface relative overflow-hidden p-7 text-center sm:p-12">
        <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-aurora-cobalt/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-56 w-56 rounded-full bg-policeGold/20 blur-3xl" />
        <div className="relative">
          <p className="section-eyebrow justify-center">Ready when you are</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-black leading-tight text-white sm:text-4xl">
            Your next exam starts with today&apos;s practice.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-white/60">
            Pick a subject, run a timed drill, review your notes, or open the Arena — your
            saved nickname keeps every score and try history together.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/practice" className="btn-gold w-full sm:w-auto">
              Start practicing <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/drill" className="btn-ghost w-full sm:w-auto">
              <Zap size={17} className="text-policeGold" aria-hidden="true" /> Open the Arena
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
