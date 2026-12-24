"use client";

import { motion } from "framer-motion";
import { BadgeCheck, ChevronRight, Lock, RotateCcw } from "lucide-react";
import {
  PROMOTION_THRESHOLD,
  buildArenaStages,
  currentArenaStage,
  type ArenaStack,
} from "@/lib/arena-stages";

/**
 * Stage ladder + promotion gate shown at the top of the drill page.
 * A stage contains stacks; every stack must hold a best score of at least
 * PROMOTION_THRESHOLD% before the next stage unlocks. Retries are welcome
 * because the best score always leads.
 */
export default function ArenaJourney({
  stacks,
  onOpenStack,
}: {
  stacks: ArenaStack[];
  onOpenStack: (stackId: number) => void;
}) {
  const stages = buildArenaStages(stacks);
  if (stages.length === 0) return null;

  const current = currentArenaStage(stages);
  const allComplete = stages.length > 0 && stages.every((stage) => stage.complete);
  const focus = current ?? stages[stages.length - 1];

  return (
    <section
      aria-label="Arena journey"
      className="card relative overflow-hidden border-policeGold/25"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-policeGold to-transparent" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-policeGold/80">
            Arena journey
          </p>
          <h2 className="mt-1 font-heading text-xl font-bold text-white sm:text-2xl">
            {allComplete ? "Every stage cleared" : `Stage ${focus.stage} · ${focus.subtitle}`}
          </h2>
          <p className="mt-1 max-w-md text-xs text-white/55">
            {allComplete
              ? "You climbed the whole ladder. Revisit any stage to keep your edge razor sharp."
              : `Score ${PROMOTION_THRESHOLD}% or better on every stack in this stage to unlock the next one. Retries count — your best run leads.`}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-[0.25em] text-white/40">Stage</p>
          <p className="font-heading text-2xl font-bold text-policeGold">
            {focus.stage}
            <span className="text-sm font-normal text-white/30"> / {stages[stages.length - 1].stage}</span>
          </p>
        </div>
      </div>

      <ol className="mt-5 flex items-center gap-2 overflow-x-auto pb-1" aria-label="Stage ladder">
        {stages.map((stage, index) => {
          const isFocus = stage.stage === focus.stage;
          return (
            <li key={stage.stage} className="flex shrink-0 items-center gap-2">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                  stage.complete
                    ? "border-policeGreen/40 bg-policeGreen/15 text-policeGreen"
                    : isFocus
                      ? "border-policeGold/50 bg-policeGold/20 text-policeGold shadow-[0_0_18px_rgba(255,215,0,0.2)]"
                      : stage.unlocked
                        ? "border-white/15 bg-white/5 text-white/70"
                        : "border-white/10 bg-white/[0.03] text-white/30"
                }`}
              >
                {stage.complete ? (
                  <BadgeCheck size={16} aria-hidden />
                ) : stage.unlocked ? (
                  stage.stage
                ) : (
                  <Lock size={13} aria-hidden />
                )}
              </div>
              <div className="min-w-0">
                <p className={`text-[10px] font-bold uppercase tracking-widest ${isFocus ? "text-policeGold" : "text-white/45"}`}>
                  Stage {stage.stage}
                </p>
                <p className="text-[10px] text-white/40">{stage.subtitle}</p>
              </div>
              {index < stages.length - 1 && (
                <span className={`mx-1 h-px w-5 ${stage.complete ? "bg-policeGreen/40" : "bg-white/15"}`} aria-hidden />
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[10px]">
          <span className="uppercase tracking-widest text-white/40">
            {focus.stacksReady} of {focus.stacksTotal} stacks at {PROMOTION_THRESHOLD}%+
          </span>
          <span className="font-semibold text-policeGold">{focus.score}% stage score</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-policeGold to-policeGreen"
            initial={{ width: 0 }}
            animate={{ width: `${focus.score}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/55">
            Stage map
          </h3>
          <span className="text-[10px] text-white/40">
            {stages.reduce((total, stage) => total + stage.stacksReady, 0)}/
            {stages.reduce((total, stage) => total + stage.stacksTotal, 0)} stacks cleared
          </span>
        </div>

        <div className="space-y-3">
          {stages.map((stage) => {
            const isFocus = stage.stage === focus.stage;
            return (
              <section
                key={stage.stage}
                aria-label={`Stage ${stage.stage} — ${stage.subtitle}`}
                className={`rounded-2xl border p-3 ${
                  stage.complete
                    ? "border-policeGreen/25 bg-policeGreen/[0.05]"
                    : isFocus
                      ? "border-policeGold/30 bg-policeGold/[0.05]"
                      : stage.unlocked
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`inline-flex h-6 shrink-0 items-center rounded-lg border px-2 text-[10px] font-bold ${
                        stage.complete
                          ? "border-policeGreen/40 bg-policeGreen/15 text-policeGreen"
                          : isFocus
                            ? "border-policeGold/50 bg-policeGold/20 text-policeGold"
                            : stage.unlocked
                              ? "border-white/15 bg-white/5 text-white/70"
                              : "border-white/10 bg-white/[0.03] text-white/40"
                      }`}
                    >
                      Stage {stage.stage}
                    </span>
                    <h4 className="truncate font-heading text-sm font-bold text-white">
                      {stage.subtitle}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {stage.complete ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-policeGreen/30 bg-policeGreen/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-policeGreen">
                        <BadgeCheck size={11} aria-hidden /> Cleared
                      </span>
                    ) : isFocus ? (
                      <span className="inline-flex items-center rounded-full border border-policeGold/30 bg-policeGold/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-policeGold">
                        Current
                      </span>
                    ) : stage.unlocked ? (
                      <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/60">
                        Open
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/40">
                        <Lock size={10} aria-hidden /> Locked
                      </span>
                    )}
                    <span className="text-[10px] text-white/40">
                      {stage.stacksReady}/{stage.stacksTotal} at {PROMOTION_THRESHOLD}%+
                    </span>
                  </div>
                </header>

                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${
                        stage.complete
                          ? "bg-gradient-to-r from-policeGreen to-policeGold"
                          : stage.unlocked
                            ? "bg-gradient-to-r from-policeGold to-amber-400"
                            : "bg-white/20"
                      }`}
                      style={{ width: `${stage.unlocked ? stage.score : 0}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-semibold ${stage.complete ? "text-policeGreen" : "text-policeGold"}`}>
                    {stage.score}% stage score
                  </span>
                </div>

                <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {stage.stacks.map((item) => (
                    <li
                      key={item.stack.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 ${
                        stage.unlocked
                          ? item.ready
                            ? "border-policeGreen/25 bg-policeGreen/5"
                            : "border-white/10 bg-white/[0.04]"
                          : "border-white/10 bg-white/[0.02]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-base leading-none" aria-hidden>
                            {item.stack.icon || "📚"}
                          </span>
                          <p
                            className={`truncate text-sm font-semibold ${
                              stage.unlocked ? "text-white" : "text-white/50"
                            }`}
                          >
                            {item.stack.title}
                          </p>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full ${
                                item.ready
                                  ? "bg-gradient-to-r from-policeGreen to-policeGold"
                                  : stage.unlocked
                                    ? "bg-gradient-to-r from-policeGold to-amber-400"
                                    : "bg-white/20"
                              }`}
                              style={{ width: `${item.score}%` }}
                            />
                          </div>
                          <span
                            className={`text-[10px] font-bold ${
                              item.ready
                                ? "text-policeGreen"
                                : stage.unlocked
                                  ? "text-policeGold"
                                  : "text-white/35"
                            }`}
                          >
                            {item.score}%
                          </span>
                        </div>
                      </div>

                      {!stage.unlocked ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[10px] font-semibold text-white/35">
                          <Lock size={11} aria-hidden /> Locked
                        </span>
                      ) : item.ready ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-policeGreen/30 bg-policeGreen/10 px-2.5 py-1 text-[10px] font-bold text-policeGreen">
                          <BadgeCheck size={12} aria-hidden /> Cleared
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenStack(item.stack.id)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-policeGold px-3 py-1.5 text-[11px] font-bold text-policeBlue transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-policeGold"
                        >
                          {item.attempted ? (
                            <>
                              <RotateCcw size={12} aria-hidden /> Retry
                            </>
                          ) : (
                            <>
                              Start <ChevronRight size={12} aria-hidden />
                            </>
                          )}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
