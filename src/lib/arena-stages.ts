/**
 * Arena journey rules: stage promotion, retry guidance and student insights.
 *
 * Everything here is pure so the drill page and the tests share one source of
 * truth for when a student promotes from one stage to the next.
 */

/** A student must reach this best score on every stack in a stage to promote. */
export const PROMOTION_THRESHOLD = 90;

export const STAGE_SUBTITLES: Record<number, string> = {
  1: "Foundation",
  2: "Momentum",
  3: "Exam Sprint",
  4: "Challenge",
  5: "Grand Mastery",
};

/**
 * Fallback stage assignments used when the database has not been migrated yet
 * (migration-v9-arena-stages.sql stores the same grouping in lesson_stacks.stage).
 */
const FALLBACK_STAGE_BY_STACK: Record<number, number> = {
  1: 1, 2: 1, 3: 1, 8: 1,
  4: 2, 5: 2, 10: 2,
  16: 3, 17: 3, 19: 3,
  18: 4, 20: 4, 6: 4,
  7: 5, 9: 5, 21: 5,
};

export type ArenaAttempt = {
  tryNumber?: number;
  completed?: boolean;
  percentage?: number;
  timeSpentSeconds?: number;
  mastered?: boolean;
  submissions?: number;
};

export type ArenaCardProgress = {
  percent?: number;
  mastered?: boolean;
  started?: boolean;
} | null;

export type ArenaCard = {
  id?: number;
  title?: string;
  card_type?: string;
  time_limit_minutes?: number;
  mastered?: boolean;
  totalAttempts?: number;
  attemptHistory?: ArenaAttempt[];
  bestAttempt?: { completed?: boolean; percentage?: number; timeSpentSeconds?: number } | null;
  spellingProgress?: ArenaCardProgress;
  wordVaultProgress?: ArenaCardProgress;
};

export type ArenaStack = {
  id: number;
  title: string;
  description?: string;
  icon?: string;
  stage?: number | null;
  drillSets: ArenaCard[];
};

export type StageStackSummary = {
  stack: ArenaStack;
  score: number;
  ready: boolean;
  attempted: boolean;
  cards: number;
  cardsAtGoal: number;
};

export type ArenaStage = {
  stage: number;
  subtitle: string;
  stacks: StageStackSummary[];
  score: number;
  complete: boolean;
  unlocked: boolean;
  stacksReady: number;
  stacksTotal: number;
};

function clampPercent(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function populationStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const average = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

/** The database stage wins; the fallback grouping keeps stages alive pre-migration. */
export function resolveStackStage(stack: ArenaStack): number {
  const explicit = Number(stack.stage);
  if (Number.isFinite(explicit) && explicit >= 1) return Math.floor(explicit);
  return FALLBACK_STAGE_BY_STACK[stack.id] ?? 1;
}

export function stageSubtitle(stage: number): string {
  return STAGE_SUBTITLES[stage] ?? `Stage ${stage}`;
}

/** A card's best completed score, including self-paced progress cards. */
export function cardBestScore(card: ArenaCard): number {
  const best = card.bestAttempt;
  const fromAttempt = best?.completed ? clampPercent(best.percentage) : 0;
  const fromProgress = Math.max(
    clampPercent(card.spellingProgress?.percent),
    clampPercent(card.wordVaultProgress?.percent)
  );
  const fromMastery = card.mastered ? 100 : 0;
  return Math.max(fromAttempt, fromProgress, fromMastery);
}

export function cardAttemptCount(card: ArenaCard): number {
  const fromHistory = card.attemptHistory?.length ?? 0;
  const fromTotal = Number(card.totalAttempts) || 0;
  return Math.max(fromHistory, fromTotal);
}

export function cardNeedsRetry(card: ArenaCard): boolean {
  const attempted = cardAttemptCount(card) > 0 || cardBestScore(card) > 0;
  return attempted && cardBestScore(card) < PROMOTION_THRESHOLD;
}

export function stackScore(stack: ArenaStack): number {
  if (!stack.drillSets?.length) return 0;
  return clampPercent(mean(stack.drillSets.map(cardBestScore)));
}

export function stackReadyForPromotion(stack: ArenaStack): boolean {
  return stack.drillSets.length > 0 && stackScore(stack) >= PROMOTION_THRESHOLD;
}

export function summarizeStageStack(stack: ArenaStack): StageStackSummary {
  const cards = stack.drillSets || [];
  const score = stackScore(stack);
  return {
    stack,
    score,
    ready: cards.length > 0 && score >= PROMOTION_THRESHOLD,
    attempted: cards.some((card) => cardAttemptCount(card) > 0 || cardBestScore(card) > 0),
    cards: cards.length,
    cardsAtGoal: cards.filter((card) => cardBestScore(card) >= PROMOTION_THRESHOLD).length,
  };
}

/**
 * Build the ordered stage ladder. Stage 1 is always open; each later stage
 * unlocks once every stack in the stage before it reaches the promotion bar.
 */
export function buildArenaStages(stacks: ArenaStack[]): ArenaStage[] {
  const byStage = new Map<number, ArenaStack[]>();
  for (const stack of stacks) {
    const stage = resolveStackStage(stack);
    const bucket = byStage.get(stage) ?? [];
    bucket.push(stack);
    byStage.set(stage, bucket);
  }

  const orderedNumbers = Array.from(byStage.keys()).sort((a, b) => a - b);
  let priorStagesComplete = true;

  return orderedNumbers.map((stage, index) => {
    const stageStacks = (byStage.get(stage) ?? []).map(summarizeStageStack);
    const complete = stageStacks.length > 0 && stageStacks.every((item) => item.ready);
    const unlocked = index === 0 || priorStagesComplete;
    priorStagesComplete = priorStagesComplete && complete;

    return {
      stage,
      subtitle: stageSubtitle(stage),
      stacks: stageStacks,
      score: clampPercent(mean(stageStacks.map((item) => item.score))),
      complete,
      unlocked,
      stacksReady: stageStacks.filter((item) => item.ready).length,
      stacksTotal: stageStacks.length,
    };
  });
}

/** The stage a student is working on right now (the first unlocked, incomplete stage). */
export function currentArenaStage(stages: ArenaStage[]): ArenaStage | null {
  return stages.find((stage) => stage.unlocked && !stage.complete) ?? null;
}

export function findCardStack(stacks: ArenaStack[], cardId: number): ArenaStack | null {
  for (const stack of stacks) {
    if (stack.drillSets.some((card) => card.id === cardId)) return stack;
  }
  return null;
}

export type ArenaInsights = {
  hasActivity: boolean;
  accuracy: number;
  totalAttempts: number;
  completedAttempts: number;
  retries: number;
  retriedCards: number;
  cardsPractised: number;
  consistency: number | null;
  consistencyLabel: string;
  concentration: number | null;
  concentrationLabel: string;
  iq: number;
  iqLabel: string;
  affirmations: string[];
};

export function consistencyLabel(score: number | null): string {
  if (score === null) return "Awaiting another try";
  if (score >= 85) return "Rock solid";
  if (score >= 65) return "Steady";
  if (score >= 45) return "Finding rhythm";
  return "Warming up";
}

export function concentrationLabel(score: number | null): string {
  if (score === null) return "No runs yet";
  if (score >= 85) return "Locked in";
  if (score >= 65) return "Focused";
  if (score >= 45) return "Settling in";
  return "Take a breath";
}

export function iqLabel(iq: number): string {
  if (iq >= 130) return "Arena Grandmaster";
  if (iq >= 120) return "Sharp mind";
  if (iq >= 110) return "Rising scholar";
  if (iq >= 100) return "Steady climber";
  return "Apprentice";
}

function buildAffirmations(input: {
  accuracy: number;
  completedAttempts: number;
  retries: number;
  consistency: number | null;
  concentration: number | null;
}): string[] {
  const lines: string[] = [];
  const { accuracy, completedAttempts, retries, consistency, concentration } = input;

  if (retries >= 3) {
    lines.push("Retries are where mastery is made — you keep showing up, and it shows.");
  }
  if (accuracy >= 90) {
    lines.push("You're turning practice into precision. That standard is yours to keep.");
  }
  if (consistency !== null && consistency >= 80) {
    lines.push("Your scores barely waver. That steadiness is a quiet superpower.");
  }
  if (concentration !== null && concentration >= 80) {
    lines.push("You stay locked in from the first question to the last. Rare and powerful.");
  }
  if (completedAttempts > 0 && accuracy < 70) {
    lines.push("Every attempt is a seed. Water it again — your next score is waiting to surprise you.");
  }
  if (completedAttempts > 0 && retries === 0 && accuracy >= 70) {
    lines.push("A clean first pass. Now stretch your range and try another stack.");
  }
  if (lines.length === 0) {
    lines.push("Your arena is waiting. One stack at a time, one win at a time.");
  }
  return lines.slice(0, 3);
}

/** Roll a student's card history into retries, consistency, focus and Arena IQ. */
export function buildArenaInsights(cards: ArenaCard[]): ArenaInsights {
  let totalAttempts = 0;
  let completedAttempts = 0;
  let retries = 0;
  let retriedCards = 0;
  let cardsPractised = 0;
  let scoreSum = 0;
  const attemptScores: number[] = [];
  const withinTimeFlags: boolean[] = [];

  for (const card of cards) {
    const runs = cardAttemptCount(card);
    const best = cardBestScore(card);
    if (runs === 0 && best === 0) continue;

    cardsPractised += 1;
    scoreSum += best;
    totalAttempts += runs;
    if (runs > 1) {
      retries += runs - 1;
      retriedCards += 1;
    }

    const limitSeconds = Math.max(0, Number(card.time_limit_minutes) || 0) * 60;
    const history = card.attemptHistory ?? [];
    if (history.length > 0) {
      for (const attempt of history) {
        if (!attempt.completed) continue;
        completedAttempts += 1;
        attemptScores.push(clampPercent(attempt.percentage));
        if (limitSeconds > 0 && Number(attempt.timeSpentSeconds) > 0) {
          withinTimeFlags.push(Number(attempt.timeSpentSeconds) <= limitSeconds);
        }
      }
    } else if (best > 0) {
      completedAttempts += 1;
      attemptScores.push(best);
    }
  }

  const hasActivity = cardsPractised > 0;
  const accuracy = hasActivity ? clampPercent(scoreSum / cardsPractised) : 0;
  const consistency = attemptScores.length >= 2
    ? Math.max(0, Math.min(100, Math.round(100 - populationStdDev(attemptScores) * 1.5)))
    : null;

  const completionRate = totalAttempts > 0 ? Math.min(1, completedAttempts / totalAttempts) : 0;
  const withinTimeRate = withinTimeFlags.length > 0
    ? withinTimeFlags.filter(Boolean).length / withinTimeFlags.length
    : completionRate;
  const concentration = totalAttempts > 0
    ? Math.round(completionRate * 60 + withinTimeRate * 40)
    : null;

  const iq = hasActivity
    ? Math.max(60, Math.min(150, Math.round(
        80 + accuracy * 0.4 + (consistency ?? 55) * 0.1 + (concentration ?? 55) * 0.1
      )))
    : 0;

  return {
    hasActivity,
    accuracy,
    totalAttempts,
    completedAttempts,
    retries,
    retriedCards,
    cardsPractised,
    consistency,
    consistencyLabel: consistencyLabel(consistency),
    concentration,
    concentrationLabel: concentrationLabel(concentration),
    iq,
    iqLabel: iqLabel(iq),
    affirmations: buildAffirmations({
      accuracy,
      completedAttempts,
      retries,
      consistency,
      concentration,
    }),
  };
}
