"use client";

import { Brain, Gauge, RefreshCw, Sparkles } from "lucide-react";
import { buildArenaInsights, type ArenaCard } from "@/lib/arena-stages";

function MetricTile({
  label,
  value,
  suffix,
  caption,
  barPercent,
  tone,
}: {
  label: string;
  value: string;
  suffix?: string;
  caption: string;
  barPercent: number | null;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/40">{label}</p>
      <p className="mt-1 flex items-baseline gap-1">
        <span className={`font-heading text-2xl font-bold leading-none ${tone}`}>{value}</span>
        {suffix && <span className="text-[10px] font-semibold text-white/40">{suffix}</span>}
      </p>
      <p className="mt-1 text-[10px] text-white/55">{caption}</p>
      {barPercent !== null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-policeGold to-policeGreen"
            style={{ width: `${Math.max(0, Math.min(100, barPercent))}%` }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Retry, consistency, concentration and Arena IQ — a warm mirror of how the
 * student has been practising, plus a line of encouragement to keep going.
 */
export default function ArenaInsights({ cards }: { cards: ArenaCard[] }) {
  const insights = buildArenaInsights(cards);

  if (!insights.hasActivity) {
    return (
      <section aria-label="Arena profile" className="card border-white/10">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-policeGold/25 to-amber-500/10 text-policeGold">
            <Sparkles size={18} aria-hidden />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-policeGold/80">
              Arena profile
            </p>
            <h2 className="mt-0.5 font-heading text-lg font-bold text-white">
              Your story starts with one card
            </h2>
            <p className="mt-1 text-xs text-white/55">
              Finish a stack and your Arena IQ, consistency, concentration and retry record will appear here.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Arena profile" className="card border-white/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-policeGold/80">
            Arena profile
          </p>
          <h2 className="mt-0.5 font-heading text-lg font-bold text-white">
            Your growth, in numbers
          </h2>
        </div>
        <Sparkles size={18} className="mt-0.5 shrink-0 text-policeGold/70" aria-hidden />
      </div>

      <div className="mt-4 rounded-2xl border border-policeGold/25 bg-gradient-to-r from-policeGold/15 via-policeGold/5 to-transparent p-4">
        <div className="flex items-start gap-2.5">
          <Sparkles size={16} className="mt-0.5 shrink-0 text-policeGold" aria-hidden />
          <div className="space-y-1">
            {insights.affirmations.map((line) => (
              <p key={line} className="text-sm font-medium leading-relaxed text-amber-100/90">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MetricTile
          label="Arena IQ"
          value={String(insights.iq)}
          caption={insights.iqLabel}
          barPercent={(insights.iq / 150) * 100}
          tone="text-policeGold"
        />
        <MetricTile
          label="Consistency"
          value={insights.consistency === null ? "—" : String(insights.consistency)}
          caption={insights.consistencyLabel}
          barPercent={insights.consistency}
          tone="text-policeGreen"
        />
        <MetricTile
          label="Concentration"
          value={insights.concentration === null ? "—" : String(insights.concentration)}
          caption={insights.concentrationLabel}
          barPercent={insights.concentration}
          tone="text-sky-300"
        />
        <MetricTile
          label="Retries"
          value={String(insights.retries)}
          suffix={insights.retries === 1 ? "retry" : "retries"}
          caption={
            insights.retries > 0
              ? `across ${insights.retriedCards} ${insights.retriedCards === 1 ? "card" : "cards"}`
              : "no retries yet — clean first passes"
          }
          barPercent={null}
          tone="text-orange-300"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-white/40">
        <span className="inline-flex items-center gap-1.5">
          <Gauge size={12} aria-hidden /> {insights.cardsPractised} {insights.cardsPractised === 1 ? "card" : "cards"} practised
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Brain size={12} aria-hidden /> {insights.accuracy}% average best score
        </span>
        <span className="inline-flex items-center gap-1.5">
          <RefreshCw size={12} aria-hidden /> {insights.totalAttempts} {insights.totalAttempts === 1 ? "run" : "runs"} recorded
        </span>
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-white/30">
        Arena IQ blends your accuracy, consistency and focus. It's a mirror of your practice, not a verdict.
      </p>
    </section>
  );
}
