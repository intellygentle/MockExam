import type { SupabaseClient } from "@supabase/supabase-js";
import { getLessonCard } from "./lesson-cards";
import { loadSpellingProgress } from "./spelling-quiz-progress";
import { loadWordVaultProgress } from "./word-vault-progress";
import { WORD_VAULT_TOTAL_WORDS } from "./word-vault-challenge-content";

/**
 * Shared drill-card classification + student progress rules.
 *
 * Both /api/drills/sets and /api/stacks (and the analytics route) use these
 * helpers so a card's mastered state, attempt count, accuracy and try history
 * mean exactly the same thing everywhere in the app.
 */

export const LESSON_CARD_TYPES = new Set([
  "capitalization",
  "sentence_types",
  "sentence_combining",
  "true_false",
  "combine_seq",
  "error_correction",
  "para_gapfill",
  "sentence_expansion",
  "sentence_expansion_mcq",
  "word_table",
  "study",
  "definition_recall",
  "spelling_quiz",
  "spelling_dictation",
  "spelling_listening",
  "spelling_story",
]);

export const TRACKED_VOCAB_SLUGS = ["flash", "matching", "blanks", "spelling"];

export function isLessonCardType(cardType: string | null | undefined): boolean {
  return LESSON_CARD_TYPES.has(cardType || "quiz");
}

export function isTrackedVocabCard(cardType: string | null | undefined, slug: string | null | undefined): boolean {
  return (cardType || "quiz") === "vocabulary" && TRACKED_VOCAB_SLUGS.includes(slug || "");
}

export function isWordVaultCardType(cardType: string | null | undefined): boolean {
  return cardType === "spelling_listening" || cardType === "spelling_story";
}

/** Self-paced cards whose mastered row has no per-item score (studied = 100%). */
export function isStudyMarkerType(cardType: string | null | undefined): boolean {
  return cardType === "study" || cardType === "definition_recall";
}

/** Resolve the number of items a card is scored out of. */
export function getSetItemCount(set: any, cardType: string): number {
  if (isLessonCardType(cardType)) {
    const cardDef = getLessonCard(cardType, set?.capitalization_slug);
    if (cardDef) return cardDef.questions.length || 1;
    if (isWordVaultCardType(cardType)) return WORD_VAULT_TOTAL_WORDS;
  }
  return Number(set?.question_count) > 0 ? Number(set.question_count) : 1;
}

/** A finished attempt is mastered only when every item was answered correctly. */
export function isDrillAttemptMastered(a: any): boolean {
  if (!a) return false;
  if (!a.completed || !a.mastered) return false;
  const total = Number(a.total_questions ?? 0);
  return total > 0 && Number(a.correct_answers ?? 0) >= total;
}

export function drillAttemptPercent(a: any): number {
  const total = Math.max(Number(a?.total_questions ?? 0), 1);
  const correct = Math.max(0, Number(a?.correct_answers ?? 0));
  return Math.min(100, Math.round((correct / total) * 100));
}

/**
 * Score for a capitalization_attempts row.
 *  - Self-paced study/definition-recall rows carry lines_correct = 0 but are
 *    mastered on completion, so a mastered row is 100% (in progress is 0%).
 *  - Spelling quiz / Word Vault rows store learned words in lines_correct.
 *  - Graded lesson cards store correctly answered items in lines_correct.
 */
export function lessonAttemptPercent(a: any, cardType: string, totalItems: number): number {
  if (isStudyMarkerType(cardType)) {
    return a?.status === "mastered" ? 100 : 0;
  }
  const total = Math.max(Number(totalItems ?? 0), 1);
  const lines = Math.max(0, Number(a?.lines_correct ?? 0));
  return Math.min(100, Math.round((lines / total) * 100));
}

export function lessonAttemptMastered(a: any): boolean {
  return a?.status === "mastered";
}

export function lessonAttemptDurationSeconds(a: any): number {
  if (!a?.started_at) return 0;
  const start = new Date(a.started_at).getTime();
  const end = a.completed_at ? new Date(a.completed_at).getTime() : NaN;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 1000));
}

export type AttemptHistoryEntry = {
  tryNumber: number;
  completed: boolean;
  quit: boolean;
  correctAnswers: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  mastered: boolean;
  submissions?: number;
  startedAt?: string | null;
  completedAt?: string | null;
};

export type BestAttempt = {
  id?: number;
  completed: boolean;
  mastered?: boolean;
  correctAnswers: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  percentage: number;
  submissions?: number;
};

export type StudentSetProgress = {
  mastered: boolean;
  totalAttempts: number;
  completedAttempts: number;
  attemptHistory: AttemptHistoryEntry[];
  bestAttempt: BestAttempt | null;
  spellingProgress?: {
    learnedWords: number;
    totalWords: number;
    percent: number;
    mastered: boolean;
    started: boolean;
  } | null;
  wordVaultProgress?: {
    learnedWords: number;
    totalWords: number;
    percent: number;
    mastered: boolean;
    started: boolean;
  } | null;
};

function pickBestAttempt(attempts: Array<{ row: any; entry: AttemptHistoryEntry }>): BestAttempt | null {
  if (attempts.length === 0) return null;
  const completed = attempts.filter((a) => a.entry.completed);
  const pool = completed.length > 0 ? completed : attempts;
  // Highest score wins; on a tie the faster attempt wins.
  const best = pool.reduce((winner, candidate) => {
    const w = winner.entry;
    const c = candidate.entry;
    if (c.percentage !== w.percentage) return c.percentage > w.percentage ? candidate : winner;
    if (c.mastered !== w.mastered) return c.mastered ? candidate : winner;
    const wTime = w.timeSpentSeconds || Number.MAX_SAFE_INTEGER;
    const cTime = c.timeSpentSeconds || Number.MAX_SAFE_INTEGER;
    return cTime < wTime ? candidate : winner;
  });
  return {
    id: best.row?.id,
    completed: best.entry.completed,
    mastered: best.entry.mastered,
    correctAnswers: best.entry.correctAnswers,
    totalQuestions: best.entry.totalQuestions,
    timeSpentSeconds: best.entry.timeSpentSeconds,
    percentage: best.entry.percentage,
    submissions: best.entry.submissions,
  };
}

/** Load one student's progress for a single drill set. */
export async function loadStudentSetProgress(
  supabase: SupabaseClient,
  set: any,
  studentName: string
): Promise<StudentSetProgress> {
  const name = (studentName || "").trim();
  const cardType = set?.card_type || "quiz";
  const slug = set?.capitalization_slug || "";
  const empty: StudentSetProgress = {
    mastered: false,
    totalAttempts: 0,
    completedAttempts: 0,
    attemptHistory: [],
    bestAttempt: null,
    spellingProgress: null,
    wordVaultProgress: null,
  };
  if (!name) return empty;

  const questionCount = getSetItemCount(set, cardType);

  // ── Lesson cards: capitalization_attempts ──
  if (isLessonCardType(cardType)) {
    const { data: attempts } = await supabase
      .from("capitalization_attempts")
      .select("*")
      .eq("student_name", name)
      .eq("drill_set_id", set.id)
      .order("started_at", { ascending: true });

    const rows = attempts || [];
    const pairs = rows.map((row: any, index: number) => {
      const mastered = lessonAttemptMastered(row);
      const percentage = lessonAttemptPercent(row, cardType, questionCount);
      const entry: AttemptHistoryEntry = {
        tryNumber: index + 1,
        completed: mastered,
        quit: !mastered,
        correctAnswers: Number(row.lines_correct ?? 0),
        totalQuestions: questionCount,
        percentage,
        timeSpentSeconds: lessonAttemptDurationSeconds(row),
        mastered,
        submissions: row.submissions_count ?? 0,
        startedAt: row.started_at,
        completedAt: row.completed_at,
      };
      return { row, entry };
    });

    let spellingProgress: StudentSetProgress["spellingProgress"] = null;
    if (cardType === "spelling_quiz") {
      try {
        const progress = await loadSpellingProgress(supabase, name, set.id, questionCount);
        spellingProgress = {
          learnedWords: progress.learnedWords,
          totalWords: progress.totalWords,
          percent: progress.percent,
          mastered: progress.mastered,
          started: progress.started,
        };
      } catch {
        spellingProgress = null;
      }
    }

    let wordVaultProgress: StudentSetProgress["wordVaultProgress"] = null;
    if (isWordVaultCardType(cardType)) {
      try {
        const progress = await loadWordVaultProgress(supabase, name, set.id, WORD_VAULT_TOTAL_WORDS);
        wordVaultProgress = {
          learnedWords: progress.learnedWords,
          totalWords: progress.totalWords,
          percent: progress.percent,
          mastered: progress.mastered,
          started: progress.started,
        };
      } catch {
        wordVaultProgress = null;
      }
    }

    // Spelling quiz keeps ONE attempt row per student and counts every
    // 5-minute run in submissions_count, so its run count comes from there.
    const isSpellingQuiz = cardType === "spelling_quiz";
    const totalAttempts = isSpellingQuiz
      ? rows.reduce((sum: number, row: any) => sum + (Number(row.submissions_count) || 0), 0)
      : rows.length;

    return {
      mastered: pairs.some((p) => p.entry.mastered) || !!spellingProgress?.mastered || !!wordVaultProgress?.mastered,
      totalAttempts,
      completedAttempts: pairs.filter((p) => p.entry.completed).length,
      attemptHistory: pairs.map((p) => p.entry),
      bestAttempt: pickBestAttempt(pairs),
      spellingProgress,
      wordVaultProgress,
    };
  }

  // ── Tracked vocabulary cards: interactive runs + answer-less markers ──
  if (isTrackedVocabCard(cardType, slug)) {
    const { data: rows } = await supabase
      .from("drill_attempts")
      .select("*")
      .eq("student_name", name)
      .eq("drill_set_id", set.id)
      .order("created_at", { ascending: true });
    const allRows = rows || [];
    const ids = allRows.map((r: any) => r.id);
    const { data: answers } = await supabase
      .from("drill_attempt_answers")
      .select("attempt_id")
      .in("attempt_id", ids.length > 0 ? ids : [0]);
    const answerCount = new Map<number, number>();
    for (const a of answers || []) {
      answerCount.set(a.attempt_id, (answerCount.get(a.attempt_id) || 0) + 1);
    }
    const isMarker = (a: any) => !!a.completed && !!a.mastered && !((answerCount.get(a.id) || 0) > 0);
    const markers = allRows.filter(isMarker);
    const runs = allRows.filter((a: any) => !isMarker(a));

    const pairs = runs.map((row: any, index: number) => {
      const total = Number(row.total_questions ?? 0) || Math.max(answerCount.get(row.id) || 0, 1);
      const mastered = isDrillAttemptMastered(row);
      const entry: AttemptHistoryEntry = {
        tryNumber: index + 1,
        completed: !!row.completed,
        quit: !row.completed,
        correctAnswers: Number(row.correct_answers ?? 0),
        totalQuestions: total,
        percentage: drillAttemptPercent({ ...row, total_questions: total }),
        timeSpentSeconds: row.time_spent_seconds || 0,
        mastered,
        startedAt: row.created_at || row.started_at,
        completedAt: row.completed_at,
      };
      return { row, entry };
    });

    return {
      mastered: markers.length > 0 || pairs.some((p) => p.entry.mastered),
      totalAttempts: runs.length,
      completedAttempts: pairs.filter((p) => p.entry.completed).length,
      attemptHistory: pairs.map((p) => p.entry),
      bestAttempt: pickBestAttempt(pairs),
      spellingProgress: null,
      wordVaultProgress: null,
    };
  }

  // ── Regular quizzes, passages and untracked vocabulary cards ──
  const { data: rows } = await supabase
    .from("drill_attempts")
    .select("*")
    .eq("student_name", name)
    .eq("drill_set_id", set.id)
    .order("created_at", { ascending: true });
  const list = rows || [];
  const pairs = list.map((row: any, index: number) => {
    const total = Number(row.total_questions ?? 0) || questionCount;
    const mastered = isDrillAttemptMastered(row);
    const entry: AttemptHistoryEntry = {
      tryNumber: index + 1,
      completed: !!row.completed,
      quit: !row.completed,
      correctAnswers: Number(row.correct_answers ?? 0),
      totalQuestions: total,
      percentage: drillAttemptPercent({ ...row, total_questions: total }),
      timeSpentSeconds: row.time_spent_seconds || 0,
      mastered,
      startedAt: row.created_at || row.started_at,
      completedAt: row.completed_at,
    };
    return { row, entry };
  });

  return {
    mastered: pairs.some((p) => p.entry.mastered),
    totalAttempts: list.length,
    completedAttempts: pairs.filter((p) => p.entry.completed).length,
    attemptHistory: pairs.map((p) => p.entry),
    bestAttempt: pickBestAttempt(pairs),
    spellingProgress: null,
    wordVaultProgress: null,
  };
}
