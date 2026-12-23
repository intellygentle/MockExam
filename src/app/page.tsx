"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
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
      <section className="relative pt-4 sm:pt-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-policeGold/25 bg-policeGold/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-policeGold">
              <Sparkles size={13} /> JSS3 &amp; SS3 · WAEC · NECO · Basic Education
            </div>

            <h1 className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Study sharper.
              <br />
              Enter the <span className="text-gradient-gold">Arena.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
              Master past questions with timed drills, instant step-by-step explanations,
              structured subject notes, and active recall — built in one focused space for
              Nigerian secondary school scholars.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/practice" className="btn-gold w-full sm:w-auto">
                Start practicing <ArrowRight size={17} />
              </Link>
              <Link href="/drill" className="btn-ghost w-full sm:w-auto">
                <Zap size={17} className="text-policeGold" /> Open the Arena
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-white/45">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" /> No password
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" /> Saved nickname login
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-300" /> Progress tied to you
              </span>
            </div>
          </motion.div>

          {/* Nickname login + arena preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="space-y-4"
          >
            <div className="glass-panel relative overflow-hidden p-5 sm:p-6">
              <div className="absolute inset-x-0 top-0 h-px aurora-line" />
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="section-eyebrow">Your nickname · your login</p>
                  <h2 className="mt-1 font-heading text-xl font-bold text-white">
                    {savedName && !editing ? "Welcome back, scholar" : "Save & enter"}
                  </h2>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-policeGold/25 to-amber-600/10 text-policeGold">
                  {savedName && !editing ? <ShieldCheck size={20} /> : <User size={20} />}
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
                      className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-policeGold/70 focus:ring-2 focus:ring-policeGold/15"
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
                      className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-policeGold/70 focus:ring-2 focus:ring-policeGold/15"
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
            <div className="card relative overflow-hidden p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-200">
                  <Target size={11} /> Arena preview
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-white/40">
                  <Timer size={12} className="text-policeGold" /> Timed drill
                </span>
              </div>
              <p className="rounded-xl border border-white/10 bg-black/25 p-3.5 font-mono text-xs leading-relaxed text-white/80">
                If y = 3x² − 4x + 7, find dy/dx at x = 2.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/65">A. 6</div>
                <div className="flex items-center justify-between rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 font-semibold text-emerald-200">
                  B. 8 <CheckCircle2 size={13} />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-white/50">
                  <BrainCircuit size={11} className="text-sky-300" /> Instant explanation
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-white/50">
                  <Layers size={11} className="text-policeGold" /> Try history
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-white/50">
                  <Trophy size={11} className="text-emerald-300" /> Card mastery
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
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 backdrop-blur"
            >
              <fact.icon size={17} className="shrink-0 text-policeGold" />
              <span className="text-xs font-semibold text-white/70">{fact.label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── TOOLKIT ── */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="section-eyebrow">The Arena Toolkit</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything required for exam mastery
          </h2>
          <p className="text-sm leading-relaxed text-white/55 sm:text-base">
            Designed around how high-scoring candidates revise: rapid diagnostics, timed
            execution, and active memory recall.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toolkit.map((item, index) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border bg-gradient-to-br ${item.accent}`}>
                  <item.icon size={20} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/35">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/55">{item.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ── TRACKS ── */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Link
          href="/practice?level=jss3"
          className="group relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-ink-800/70 to-ink-900/80 p-6 transition hover:border-emerald-300/40 sm:p-8"
        >
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl transition group-hover:bg-emerald-400/20" />
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-emerald-200/80">Junior Secondary</p>
          <h3 className="mt-2 font-display text-3xl font-bold text-white">JSS3 — Basic Education</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
            Build rock-solid fundamentals across Mathematics, English Studies, Basic Science,
            and Civic Education for BECE success.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-200 transition group-hover:gap-3">
            Explore JSS3 Track <ArrowRight size={15} />
          </span>
        </Link>

        <Link
          href="/practice?level=ss3"
          className="group relative overflow-hidden rounded-3xl border border-policeGold/25 bg-gradient-to-br from-policeGold/15 via-ink-800/70 to-ink-900/80 p-6 transition hover:border-policeGold/50 sm:p-8"
        >
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-policeGold/10 blur-3xl transition group-hover:bg-policeGold/20" />
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-policeGold/85">Senior Secondary</p>
          <h3 className="mt-2 font-display text-3xl font-bold text-white">SS3 — WAEC &amp; NECO</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">
            High-stakes exam preparation with past-question banks, timed objective drills,
            and structured revision notes.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-policeGold transition group-hover:gap-3">
            Explore SS3 Track <ArrowRight size={15} />
          </span>
        </Link>
      </section>

      {/* ── MILESTONES ── */}
      <section className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="section-eyebrow">Scholar Milestones</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Earn 5 Achievement Badges
            </h2>
            <p className="text-sm leading-relaxed text-white/55">
              Badges unlock automatically as you practice — based on your points, streaks,
              and accuracy.
            </p>
          </div>
          <Link href="/practice" className="btn-ghost w-fit text-xs">
            Start a practice run <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {milestones.map((badge, index) => (
            <motion.div
              key={badge.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur"
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-policeGold/25 bg-gradient-to-br from-policeGold/20 to-amber-600/5">
                <badge.icon size={19} className={badge.tone} />
              </div>
              <h3 className="font-heading text-sm font-bold text-white">{badge.label}</h3>
              <p className="mt-1.5 text-[10px] leading-relaxed text-white/45">{badge.rule}</p>
              <Lock size={11} className="absolute right-3 top-3 text-white/15" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative overflow-hidden rounded-[2rem] border border-policeGold/25 bg-gradient-to-br from-aurora-cobalt/25 via-ink-800/80 to-ink-950 p-7 text-center shadow-aurora sm:p-12">
        <div className="absolute inset-x-0 top-0 h-px aurora-line" />
        <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-aurora-cobalt/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-56 w-56 rounded-full bg-policeGold/15 blur-3xl" />
        <p className="section-eyebrow">Ready when you are</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
          Your next exam starts with today&apos;s practice.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60">
          Pick a subject, run a timed drill, review your notes, or open the Arena — your
          saved nickname keeps every score and try history together.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/practice" className="btn-gold w-full sm:w-auto">
            Start practicing <ArrowRight size={17} />
          </Link>
          <Link href="/drill" className="btn-ghost w-full sm:w-auto">
            <Zap size={17} className="text-policeGold" /> Open the Arena
          </Link>
        </div>
      </section>
    </div>
  );
}
