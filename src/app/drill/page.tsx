"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, Timer, Zap, Trophy, Target, ArrowRight, ArrowLeft,
  User, Shield, AlertTriangle,
  Loader2, RotateCcw, BookOpen, BrainCircuit,
  Hourglass, Flame, Sparkles, ChevronRight, ChevronDown,
  TrendingUp, TrendingDown, Minus, BadgeCheck, PencilLine,
  Layers, PenLine, Crown, Volume2, Lock, type LucideIcon
} from "lucide-react";
import QuestionCard from "@/components/QuestionCard";
import LessonCard from "@/components/LessonCard";
import PassageCard from "@/components/PassageCard";
import VocabularyCard from "@/components/VocabularyCard";
import CombineCard from "@/components/CombineCard";
import ParaGapfillCard from "@/components/ParaGapfillCard";
import SentenceExpansionCard from "@/components/SentenceExpansionCard";
import DefinitionRecallCard from "@/components/DefinitionRecallCard";
import RecallStackCard from "@/components/RecallStackCard";
import SpellingCard from "@/components/SpellingCard";
import SpellingQuizCard from "@/components/SpellingQuizCard";
import SpellingListeningCard from "@/components/SpellingListeningCard";
import SpellingStoryCard from "@/components/SpellingStoryCard";
import RulesStudyScreen from "@/components/RulesStudyScreen";
import LessonBlocks, { type LessonBlock } from "@/components/LessonBlocks";
import ArenaJourney from "@/components/ArenaJourney";
import ArenaInsights from "@/components/ArenaInsights";
import {
  PROMOTION_THRESHOLD,
  buildArenaStages,
  findCardStack,
  resolveStackStage,
} from "@/lib/arena-stages";
import type { OptionKey, OptionsRecord } from "@/lib/questions";
import confetti from "canvas-confetti";

type DrillAttemptHistory = {
  tryNumber: number;
  completed: boolean;
  quit?: boolean;
  correctAnswers: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  mastered: boolean;
  submissions?: number;
  startedAt?: string | null;
  completedAt?: string | null;
};

type CardProgressSummary = {
  learnedWords: number;
  totalWords: number;
  percent: number;
  mastered: boolean;
  started: boolean;
} | null;

type DrillSet = {
  id: number;
  title: string;
  description: string;
  subject_id: number | null;
  level: string;
  time_limit_minutes: number;
  question_count: number;
  card_type?: string;
  capitalization_slug?: string;
  lesson_content?: string;
  subjectName: string;
  mastered: boolean;
  attemptHistory: DrillAttemptHistory[];
  bestAttempt: {
    id?: number;
    completed: boolean;
    correctAnswers: number;
    totalQuestions: number;
    timeSpentSeconds: number;
    percentage: number;
    submissions?: number;
  } | null;
  totalAttempts: number;
  completedAttempts?: number;
  spellingProgress?: CardProgressSummary;
  wordVaultProgress?: CardProgressSummary;
  created_at: string;
};

type DrillQuestion = {
  id: number;
  question: string;
  options: OptionsRecord;
  correct: OptionKey;
  explanation: string;
  passage?: string;
  instruction?: string;
  category: string;
};

type Phase = "select" | "playing" | "lesson" | "combine" | "passage" | "vocabulary" | "spelling" | "spelling_quiz" | "spelling_listening" | "spelling_story" | "para_gapfill" | "sentence_expansion" | "definition_recall" | "rules_study" | "results";

type RulesNote = { title: string; description?: string; blocks: LessonBlock[] };

/** Parse the rules note attached to a timed quiz card (lesson_content JSON). */
const getRulesNote = (set: any): RulesNote | null => {
  if (!set?.lesson_content) return null;
  try {
    const parsed = JSON.parse(set.lesson_content);
    if (parsed?.rulesNote && Array.isArray(parsed.rulesNote.blocks) && parsed.rulesNote.blocks.length > 0) {
      return {
        title: parsed.rulesNote.title || set.title || "Rules Note",
        description: parsed.rulesNote.description || "",
        blocks: parsed.rulesNote.blocks,
      };
    }
  } catch { /* not a rules-note card */ }
  return null;
};

type StackDrillSet = {
  id: number;
  title: string;
  description: string;
  subject_id: number | null;
  level: string;
  time_limit_minutes: number;
  question_count: number;
  card_type?: string;
  capitalization_slug?: string;
  lesson_content?: string;
  subjectName: string;
  image_url?: string;
  mastered: boolean;
  totalAttempts: number;
  completedAttempts?: number;
  attemptHistory?: DrillAttemptHistory[];
  bestAttempt?: DrillSet["bestAttempt"];
  /** Spelling speed quiz: how many words are learned (correct 3 runs in a row). */
  spellingProgress?: CardProgressSummary;
  /** Word Vault listening / story: learned words out of 120. */
  wordVaultProgress?: CardProgressSummary;
};

/** Nickname login validation — a saved nickname identifies the student. */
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

function normalizeNickname(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getSetAnalytics(set: {
  totalAttempts?: number;
  attemptHistory?: DrillAttemptHistory[];
  bestAttempt?: DrillSet["bestAttempt"];
}) {
  const history = set.attemptHistory ?? [];
  const completedHistory = history.filter((h) => h.completed);
  const pool = completedHistory.length > 0 ? completedHistory : history;
  const bestPct =
    set.bestAttempt?.percentage ??
    (history.length > 0 ? Math.max(...history.map((h) => h.percentage)) : 0);
  const avgPct =
    pool.length > 0
      ? Math.round(pool.reduce((sum, h) => sum + h.percentage, 0) / pool.length)
      : 0;
  const bestTime = set.bestAttempt?.timeSpentSeconds ?? 0;
  const last = history.length > 0 ? history[history.length - 1] : null;
  const attempts = set.totalAttempts ?? history.length;
  return { history, bestPct, avgPct, bestTime, last, attempts };
}

type LessonStack = {
  id: number;
  title: string;
  description: string;
  icon: string;
  stage?: number | null;
  drillSets: StackDrillSet[];
};

export default function DrillPage() {
  const [phase, setPhase] = useState<Phase>("select");
  const [studentName, setStudentName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [nameSaved, setNameSaved] = useState(false);
  const [showIdentityEditor, setShowIdentityEditor] = useState(false);
  const [identityError, setIdentityError] = useState("");
  const [checkingIdentity, setCheckingIdentity] = useState(false);
  const [identityNotice, setIdentityNotice] = useState("");
  const [drillSets, setDrillSets] = useState<DrillSet[]>([]);
  const [stacks, setStacks] = useState<LessonStack[]>([]);
  const [expandedStackId, setExpandedStackId] = useState<number | null>(null);
  const [selectedSet, setSelectedSet] = useState<DrillSet | null>(null);
  const [questions, setQuestions] = useState<DrillQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  // True when a mastered lesson card is reopened for a fresh re-practice
  const [lessonFresh, setLessonFresh] = useState(false);
  // Passage questions (discussion prompts, not graded)
  const [passageQuestions, setPassageQuestions] = useState<{ id: number; question: string; instruction?: string }[]>([]);
  // Vocabulary words (word + meaning pairs for timed study/recall)
  const [vocabWords, setVocabWords] = useState<{ id: number; word: string; meaning: string }[]>([]);

  // Playing state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [warningsCount, setWarningsCount] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const warningTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [questionTimers, setQuestionTimers] = useState<Map<number, number>>(new Map());
  // Results from attempts completed in this page session (for repractice feedback)
  const [sessionResults, setSessionResults] = useState<{ pct: number }[]>([]);
  // Authoritative try number / previous score returned when an attempt completes
  const [resultTryNumber, setResultTryNumber] = useState<number | null>(null);
  const [resultPrevPct, setResultPrevPct] = useState<number | null>(null);
  const [promotionNotice, setPromotionNotice] = useState<string | null>(null);
  const stageCompletionRef = useRef<number | null>(null);
  // True while a drill is (re)starting — shows a spinner and blocks repeated clicks
  const [startingDrill, setStartingDrill] = useState(false);
  const sessionSetIdRef = useRef<number | null>(null);
  // Last in-flight answer POST, awaited before completing so the server has every answer
  const pendingAnswerRef = useRef<Promise<unknown> | null>(null);

  useEffect(() => {
    const stored = normalizeNickname(localStorage.getItem("scholars-arena-name") || "");
    const school = localStorage.getItem("scholars-arena-school") || "";
    if (stored && !validateNickname(stored)) {
      setStudentName(stored);
      setSchoolName(school);
      setNameSaved(true);
      loadDrillSets();
      loadStacks();
    } else {
      // Legacy "Anonymous" or empty values are not a valid login.
      if (stored) localStorage.removeItem("scholars-arena-name");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (warningTimerRef.current) clearInterval(warningTimerRef.current);
    };
  }, []);

  // Celebrate the moment a stage is cleared and the next one unlocks.
  useEffect(() => {
    if (!nameSaved || stacks.length === 0) return;
    const stages = buildArenaStages(stacks);
    const completed = stages.filter((stage) => stage.complete).length;
    const previous = stageCompletionRef.current;
    stageCompletionRef.current = completed;
    if (previous === null || completed <= previous) return;

    const nextStage = stages.find((stage) => stage.unlocked && !stage.complete);
    setPromotionNotice(
      nextStage
        ? `Stage cleared! Stage ${nextStage.stage} · ${nextStage.subtitle} is now unlocked.`
        : "Every stage cleared — you've mastered the whole arena ladder!"
    );
    confetti({
      particleCount: 220,
      spread: 150,
      origin: { y: 0.55 },
      colors: ["#FFD700", "#28a745", "#00d4ff", "#ffffff"],
    });
  }, [stacks, nameSaved]);

  const loadDrillSets = async () => {
    const name = normalizeNickname(localStorage.getItem("scholars-arena-name") || "");
    if (!name || name.toLowerCase() === "anonymous") {
      setDrillSets([]);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/drills/sets?student_name=${encodeURIComponent(name)}`);
      if (res.ok) setDrillSets(await res.json());
    } catch {}
    setLoading(false);
  };

  const loadStacks = async () => {
    const name = normalizeNickname(localStorage.getItem("scholars-arena-name") || "");
    if (!name || name.toLowerCase() === "anonymous") {
      setStacks([]);
      return;
    }
    try {
      const res = await fetch(`/api/stacks?student_name=${encodeURIComponent(name)}`);
      if (res.ok) setStacks(await res.json());
    } catch {}
  };

  // Save the nickname as the student's login. Changing it clears the previous
  // student's loaded progress and reloads analytics for the new nickname.
  const saveIdentity = async () => {
    if (checkingIdentity) return;
    const cleanName = normalizeNickname(studentName);
    const cleanSchool = schoolName.trim();
    const error = validateNickname(cleanName);
    if (error) {
      setIdentityError(error);
      return;
    }
    setCheckingIdentity(true);
    setIdentityError("");
    setIdentityNotice("");
    const previous = normalizeNickname(localStorage.getItem("scholars-arena-name") || "");

    // Confirm the nickname is not a duplicate conflict when possible. The
    // check is advisory only so a temporary network issue never blocks login.
    try {
      const res = await fetch("/api/auth/check-name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.exists) setIdentityNotice(`Welcome back, ${data.displayName || cleanName}!`);
      }
    } catch { /* offline / network issues should not block saving */ }

    localStorage.setItem("scholars-arena-name", cleanName);
    localStorage.setItem("scholars-arena-school", cleanSchool);
    setStudentName(cleanName);
    setSchoolName(cleanSchool);
    setNameSaved(true);
    setShowIdentityEditor(false);

    if (previous !== cleanName) {
      setDrillSets([]);
      setStacks([]);
      setLoading(true);
      setExpandedStackId(null);
      setSelectedSet(null);
      setSessionResults([]);
      setPromotionNotice(null);
      stageCompletionRef.current = null;
      sessionSetIdRef.current = null;
    }
    await Promise.all([loadDrillSets(), loadStacks()]);
    setCheckingIdentity(false);
  };

  // Every drill action requires a saved nickname. Returns the active name or
  // null (and re-opens the nickname editor) when none is saved.
  const requireIdentity = (): string | null => {
    const name = normalizeNickname(studentName || localStorage.getItem("scholars-arena-name") || "");
    if (!name || validateNickname(name)) {
      setNameSaved(false);
      setShowIdentityEditor(true);
      setIdentityError("Save your nickname before starting a drill.");
      return null;
    }
    localStorage.setItem("scholars-arena-name", name);
    if (schoolName.trim()) localStorage.setItem("scholars-arena-school", schoolName.trim());
    if (studentName !== name) setStudentName(name);
    return name;
  };

  const resetIdentityEditor = () => {
    setStudentName(normalizeNickname(localStorage.getItem("scholars-arena-name") || ""));
    setSchoolName(localStorage.getItem("scholars-arena-school") || "");
    setIdentityError("");
    setShowIdentityEditor(false);
  };

  const loadQuestions = async (setId: number) => {
    try {
      const { getSupabase } = await import("@/lib/supabaseClient");
      const supabase = await getSupabase();
      const { data: links } = await supabase
        .from("drill_set_questions")
        .select("question_id, question_number")
        .eq("drill_set_id", setId)
        .order("question_number");
      if (!links || links.length === 0) return [];

      const questionIds = links.map((l: any) => l.question_id);
      const { data: qData } = await supabase
        .from("questions")
        .select("*")
        .in("id", questionIds);

      const questionMap = new Map<number, any>();
      for (const q of qData || []) questionMap.set(q.id, q);

      return links.map((l: any) => {
        const q = questionMap.get(l.question_id);
        if (!q) return null;
        const opts: OptionsRecord = { a: q.option_a, b: q.option_b, c: q.option_c, d: q.option_d };
        if (q.option_e?.trim()) opts.e = q.option_e;
        return {
          id: q.id,
          question: q.question,
          options: opts,
          correct: q.correct_option,
          explanation: q.explanation || "",
          passage: q.passage || undefined,
          instruction: q.instruction || undefined,
          category: q.category || "",
        };
      }).filter(Boolean) as DrillQuestion[];
    } catch { return []; }
  };

  const handleStartVocab = async (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);

    // Load vocabulary words: question=word, explanation=meaning
    const qs = await loadQuestions(set.id);
    setVocabWords(
      qs.map((q: DrillQuestion) => ({
        id: q.id,
        word: q.question,
        meaning: q.explanation || "",
      }))
    );
    // Spelling Bee cards (word + transcription) use the SpellingCard flow
    setPhase(set.capitalization_slug === "spelling" ? "spelling" : "vocabulary");
  };

  const handleStartPassage = async (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);

    // Load passage questions (discussion prompts)
    const qs = await loadQuestions(set.id);
    setPassageQuestions(
      qs.map((q: DrillQuestion) => ({
        id: q.id,
        question: q.question,
        instruction: q.instruction,
      }))
    );
    setPhase("passage");
  };

  const handleStartLesson = (set: DrillSet, fresh = false) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setLessonFresh(fresh);
    setPhase("lesson");
  };

  const handleStartCombine = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("combine");
  };

  const handleStartParaGapfill = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("para_gapfill");
  };

  const handleStartSentenceExpansion = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("sentence_expansion");
  };

  const handleStartDefinitionRecall = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("definition_recall");
  };

  const handleStartSpellingQuiz = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("spelling_quiz");
  };

  const handleStartSpellingListening = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("spelling_listening");
  };

  const handleStartSpellingStory = (set: DrillSet) => {
    if (!requireIdentity()) return;
    setSelectedSet(set);
    setPhase("spelling_story");
  };

  const handleStartDrill = async (setOverride?: DrillSet | null) => {
    const set = setOverride ?? selectedSet;
    if (!set || startingDrill) return;
    setStartingDrill(true);
    try {
      const name = requireIdentity();
      if (!name) return;

      const qs = await loadQuestions(set.id);
      if (qs.length === 0) {
        alert("No questions found for this drill set.");
        return;
      }
      setQuestions(qs.sort(() => Math.random() - 0.5));
      setCurrentIndex(0);
      setCorrectCount(0);
      setElapsedSeconds(0);
      setWarningsCount(0);
      setShowWarning(false);
      setShowRules(false);
      setQuestionTimers(new Map());
      setResultTryNumber(null);
      setResultPrevPct(null);

      // Reset session retry tracking when switching to a different card
      if (sessionSetIdRef.current !== set.id) {
        sessionSetIdRef.current = set.id;
        setSessionResults([]);
      }

      // Create attempt
      try {
        const res = await fetch("/api/drills/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "start",
            studentName: name,
            schoolName: schoolName.trim() || localStorage.getItem("scholars-arena-school") || "",
            drillSetId: set.id,
            totalQuestions: qs.length,
          }),
        });
        const data = await res.json();
        if (data.attempt) setAttemptId(data.attempt.id);
      } catch {}

      // Start timer (clear any stale interval first)
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);

      setPhase("playing");
    } finally {
      setStartingDrill(false);
    }
  };

  // Entry point from the drills list: quiz cards that carry a rules note
  // (lesson_content → rulesNote) open the study screen first, so the rules
  // are read before the timed questions start. Regular quizzes start directly.
  const handleStartCard = async (set: DrillSet) => {
    if (!requireIdentity()) return;
    if (getRulesNote(set)) {
      setSelectedSet(set);
      setPhase("rules_study");
      return;
    }
    await handleStartDrill(set);
  };

  // Read-only study card: record that the notes were studied, then return.
  const handleFinishStudy = async () => {
    if (!selectedSet || startingDrill) return;
    const activeName = requireIdentity();
    if (!activeName) return;
    setStartingDrill(true);
    try {
      await fetch("/api/lesson-card/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: activeName,
          schoolName: schoolName.trim() || localStorage.getItem("scholars-arena-school") || "",
          drillSetId: selectedSet.id,
        }),
      });
    } catch {}
    setStartingDrill(false);
    setPhase("select");
    setSelectedSet(null);
    loadDrillSets();
    loadStacks();
  };

  // Check for time warnings
  const timeLimitMins = selectedSet?.time_limit_minutes;
  useEffect(() => {
    if (phase !== "playing" || !timeLimitMins) return;
    const targetSeconds = timeLimitMins * 60;
    if (elapsedSeconds > targetSeconds && elapsedSeconds % 30 === 0 && elapsedSeconds > 0) {
      setShowWarning(true);
      setWarningsCount((prev) => prev + 1);
      setTimeout(() => setShowWarning(false), 5000);
    }
  }, [elapsedSeconds, phase, timeLimitMins]);

  const handleAnswer = async (correct: boolean, selectedOption?: string) => {
    if (correct) setCorrectCount((prev) => prev + 1);

    // Track time per question
    const now = Date.now();
    const startTime = questionTimers.get(currentIndex) || now;
    const timeTaken = Math.round((now - startTime) / 1000);

    if (attemptId && questions[currentIndex]) {
      pendingAnswerRef.current = fetch("/api/drills/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "answer",
          attemptId,
          questionId: questions[currentIndex].id,
          selectedOption: selectedOption || "",
          correct,
          timeTakenSeconds: timeTaken,
        }),
      }).catch(() => {});
    }
  };

  const handleNext = async () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= questions.length) {
      // Complete the attempt
      if (timerRef.current) clearInterval(timerRef.current);
      if (warningTimerRef.current) clearInterval(warningTimerRef.current);

      const totalCorrect = correctCount; // snapshot

      // Record this try for repractice feedback (try counter + improvement)
      const pct = Math.round((totalCorrect / Math.max(questions.length, 1)) * 100);
      setSessionResults((prev) => [...prev, { pct }]);

      if (attemptId) {
        try {
          // Make sure the last answer is recorded before completing
          if (pendingAnswerRef.current) await pendingAnswerRef.current;
          const res = await fetch("/api/drills/attempts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "complete",
              attemptId,
              timeSpentSeconds: elapsedSeconds,
              timeWarningsCount: warningsCount,
            }),
          });
          if (res.ok) {
            const data = await res.json().catch(() => ({}));
            if (typeof data.tryNumber === "number") setResultTryNumber(data.tryNumber);
            if (typeof data.previousPercentage === "number") setResultPrevPct(data.previousPercentage);
            else setResultPrevPct(null);
          }
        } catch {}
      }

      setPhase("results");
      if (totalCorrect / questions.length >= 0.6) {
        confetti({ particleCount: 150, spread: 120, origin: { y: 0.6 }, colors: ["#FFD700", "#28a745", "#ffffff"] });
      }
      // Bigger celebration when the whole card is mastered (every question correct)
      if (totalCorrect === questions.length && questions.length > 0) {
        confetti({ particleCount: 260, spread: 160, origin: { y: 0.5 }, colors: ["#FFD700", "#28a745", "#ffffff", "#00d4ff"] });
      }
    } else {
      setCurrentIndex(nextIndex);
      setQuestionTimers((prev) => { const next = new Map(prev); next.set(nextIndex, Date.now()); return next; });
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getTimeStatus = () => {
    if (!selectedSet) return { color: "text-white/60", bg: "bg-white/5", icon: Clock, label: "Time" };
    const target = selectedSet.time_limit_minutes * 60;
    const remaining = target - elapsedSeconds;
    if (remaining > 0) return { color: "text-policeGreen", bg: "bg-policeGreen/10", icon: Timer, label: "On Pace" };
    return { color: "text-policeRed", bg: "bg-policeRed/10", icon: Hourglass, label: "Over Time" };
  };

  const isLessonCard = (set: DrillSet) =>
    set.card_type === "capitalization" ||
    set.card_type === "sentence_types" ||
    set.card_type === "sentence_combining" ||
    set.card_type === "true_false" ||
    set.card_type === "combine_seq" ||
    set.card_type === "error_correction" ||
    set.card_type === "para_gapfill" ||
    set.card_type === "sentence_expansion" ||
    set.card_type === "sentence_expansion_mcq" ||
    set.card_type === "word_table" ||
    set.card_type === "spelling_dictation";

  const isCombineSeqCard = (set: any) =>
    set.card_type === "combine_seq";

  const isErrorCorrectionCard = (set: any) =>
    set.card_type === "error_correction";

  const isPassageCard = (set: any) =>
    set.card_type === "passage";

  const isVocabCard = (set: any) =>
    set.card_type === "vocabulary";

  const isParaGapfillCard = (set: any) =>
    set.card_type === "para_gapfill";

  const isSentenceExpansionCard = (set: any) =>
    set.card_type === "sentence_expansion";

  const isSentenceExpansionMcqCard = (set: any) =>
    set.card_type === "sentence_expansion_mcq";

  // Read-only notes card (lesson_content rulesNote, no questions to answer)
  const isStudyCard = (set: any) =>
    set.card_type === "study";

  // Sequential term/definition recall card (study 10s → type the meaning)
  const isDefinitionRecallCard = (set: any) =>
    set.card_type === "definition_recall";

  // Timed 5-minute spelling speed quiz (+1 / −1 per tap)
  const isSpellingQuizCard = (set: any) =>
    set.card_type === "spelling_quiz";

  // Word Vault Activity A — listen to a sentence and type it
  const isSpellingListeningCard = (set: any) =>
    set.card_type === "spelling_listening";

  // Word Vault Activity B — listen to a chapter and fill the gaps
  const isSpellingStoryCard = (set: any) =>
    set.card_type === "spelling_story";

  const lessonBadge = (set: DrillSet) => {
    // ALOC exam banks are titled "JAMB English — …" / "WAEC Literature — …".
    if (set.title.startsWith("JAMB ")) {
      return { label: "📘 JAMB", classes: "bg-blue-500/15 text-blue-300" };
    }
    if (set.title.startsWith("WAEC ")) {
      return { label: "📚 WAEC", classes: "bg-emerald-500/15 text-emerald-300" };
    }
    if (set.card_type === "capitalization") {
      return { label: "✍️ Capitalization", classes: "bg-violet-500/15 text-violet-300" };
    }
    if (set.card_type === "sentence_types") {
      return { label: "🧩 Sentence Types", classes: "bg-teal-500/15 text-teal-300" };
    }
    if (set.card_type === "sentence_combining") {
      return { label: "🔗 Sentence Combining", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "combine_seq") {
      return { label: "✍️ Sentence Combining", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "error_correction") {
      return { label: "✏️ Error Correction", classes: "bg-orange-500/15 text-orange-300" };
    }
    if (set.card_type === "para_gapfill") {
      return { label: "📝 Paragraph Gap-Fill", classes: "bg-indigo-500/15 text-indigo-300" };
    }
    if (set.card_type === "sentence_expansion") {
      return { label: "✍️ Sentence Writing", classes: "bg-emerald-500/15 text-emerald-300" };
    }
    if (set.card_type === "sentence_expansion_mcq") {
      return { label: "📝 Sentence MCQ", classes: "bg-teal-500/15 text-teal-300" };
    }
    if (set.card_type === "word_table") {
      return { label: "🔤 Words Table", classes: "bg-orange-500/15 text-orange-300" };
    }
    if (set.card_type === "true_false") {
      return { label: "⚖️ True or False", classes: "bg-emerald-500/15 text-emerald-300" };
    }
    if (set.card_type === "study") {
      return { label: "📖 Study Notes", classes: "bg-blue-500/15 text-blue-300" };
    }
    if (set.card_type === "definition_recall") {
      return { label: "🧠 Definition Recall", classes: "bg-violet-500/15 text-violet-300" };
    }
    if (set.card_type === "spelling_quiz") {
      return { label: "⏱️ Spelling Speed Quiz", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "spelling_dictation") {
      return { label: "🎧 Spelling Dictation", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "spelling_listening") {
      return { label: "🎧 Listening Dictation", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "spelling_story") {
      return { label: "📖 Story Challenge", classes: "bg-sky-500/15 text-sky-300" };
    }
    if (set.card_type === "passage") {
      return { label: "📖 Reading Passage", classes: "bg-rose-500/15 text-rose-300" };
    }
    if (set.card_type === "vocabulary") {
      if (set.capitalization_slug === "spelling") {
        return { label: "🐝 Spelling Bee", classes: "bg-sky-500/15 text-sky-300" };
      }
      if (set.capitalization_slug === "flash") {
        return { label: "⚡ Flash Vocabulary", classes: "bg-amber-500/15 text-amber-300" };
      }
      if (set.capitalization_slug === "matching") {
        return { label: "🔗 Matching Exercise", classes: "bg-teal-500/15 text-teal-300" };
      }
      if (set.capitalization_slug === "blanks") {
        return { label: "📝 Fill in the Blanks", classes: "bg-indigo-500/15 text-indigo-300" };
      }
      return { label: "📒 Key Vocabulary", classes: "bg-amber-500/15 text-amber-300" };
    }
    return null;
  };

  // ── SELECT PHASE ──
  if (phase === "select") {
    // Mandatory nickname login: no drills are reachable until a nickname is saved.
    if (!nameSaved) {
      return (
        <div className="max-w-2xl mx-auto py-8 sm:py-14">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4 mb-8">
            <div className="inline-flex p-4 bg-gradient-to-br from-policeGold/25 to-amber-500/10 rounded-2xl border border-policeGold/25 shadow-[0_0_40px_rgba(255,215,0,0.12)]">
              <Flame size={38} className="text-policeGold" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.35em] text-policeGold/80 font-semibold">Scholars Arena</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-white tracking-tight">
              Enter the Arena
            </h1>
            <p className="text-white/55 max-w-md mx-auto text-sm sm:text-base">
              Your nickname is your login. Save it once and your drills, scores, and try history follow you every time.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card relative overflow-hidden border-policeGold/20"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-policeGold to-transparent" />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveIdentity();
              }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2">
                <User size={18} className="text-policeGold" />
                <h2 className="text-lg font-heading font-bold text-white">Choose your nickname</h2>
              </div>
              <p className="text-xs text-white/50">
                Use the same nickname every time so your progress is saved under one identity.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => { setStudentName(e.target.value); if (identityError) setIdentityError(""); }}
                  placeholder="Your nickname..."
                  autoFocus
                  maxLength={32}
                  autoComplete="nickname"
                  aria-label="Nickname"
                  className="flex-1 bg-black/40 border border-white/10 focus:border-policeGold rounded-xl px-4 py-3 text-white outline-none transition"
                />
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="School (optional)"
                  maxLength={80}
                  autoComplete="organization"
                  aria-label="School"
                  className="flex-1 bg-black/40 border border-white/10 focus:border-policeGold rounded-xl px-4 py-3 text-white outline-none transition"
                />
              </div>
              {identityError && (
                <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                  {identityError}
                </p>
              )}
              <button
                type="submit"
                disabled={!studentName.trim() || checkingIdentity}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-policeGold via-amber-300 to-policeGold text-policeBlue font-bold hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed text-sm shadow-[0_10px_30px_-10px_rgba(255,215,0,0.5)]"
              >
                {checkingIdentity ? <Loader2 size={16} className="animate-spin" /> : null}
                {checkingIdentity ? "Checking..." : "Enter the Arena"}
                {!checkingIdentity && <ArrowRight size={16} />}
              </button>
            </form>
            <div className="mt-4 bg-policeGold/10 border border-policeGold/20 rounded-xl p-3 flex items-start gap-2.5">
              <Shield size={15} className="text-policeGold shrink-0 mt-0.5" />
              <p className="text-[11px] text-white/55">
                Your nickname, time spent, and scores are recorded for each drill set.
              </p>
            </div>
          </motion.div>
        </div>
      );
    }

    // Drill sets that already live inside a stack — hide them from "More Drills"
    const stackedIds = new Set(
      stacks.flatMap((s) => s.drillSets.map((d) => d.id))
    );
    const unstackedDrillSets = drillSets.filter((s) => !stackedIds.has(s.id));

    const arenaStages = buildArenaStages(stacks);
    const lockedStageNumbers = new Set(
      arenaStages.filter((stage) => !stage.unlocked).map((stage) => stage.stage)
    );
    const allPracticeCards = [...stacks.flatMap((s) => s.drillSets), ...unstackedDrillSets];

    const focusStack = (stackId: number) => {
      setExpandedStackId(stackId);
      window.requestAnimationFrame(() => {
        document.getElementById(`stack-${stackId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };

    return (
      <div className="max-w-4xl mx-auto space-y-8 py-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
          <div className="inline-flex p-4 bg-gradient-to-br from-policeRed/20 to-orange-600/20 rounded-full border border-policeRed/20">
            <Flame size={40} className="text-orange-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-white tracking-tight">
            The Arena
          </h1>
          <p className="text-white/50 text-base sm:text-lg max-w-xl mx-auto px-2">
            Timed drill practice. Complete each set before the clock runs out and track your speed!
          </p>
        </motion.div>

        {/* Identity bar / change nickname */}
        {showIdentityEditor ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card space-y-4 border-policeGold/30">
            <div className="flex items-center gap-2">
              <PencilLine size={18} className="text-policeGold" />
              <h2 className="text-lg font-heading font-bold text-white">Change your nickname</h2>
            </div>
            <p className="text-xs text-white/50">
              Your nickname is your login. Switching it loads the progress saved under the new nickname.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveIdentity();
              }}
              className="space-y-3"
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => { setStudentName(e.target.value); if (identityError) setIdentityError(""); }}
                  placeholder="Your nickname..."
                  maxLength={32}
                  autoFocus
                  aria-label="Nickname"
                  className="flex-1 bg-black/40 border border-white/10 focus:border-policeGold rounded-xl px-4 py-3 text-white outline-none transition"
                />
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="School (optional)"
                  maxLength={80}
                  aria-label="School"
                  className="flex-1 bg-black/40 border border-white/10 focus:border-policeGold rounded-xl px-4 py-3 text-white outline-none transition"
                />
              </div>
              {identityError && (
                <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                  {identityError}
                </p>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="submit"
                  disabled={!studentName.trim() || checkingIdentity}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-policeGold text-policeBlue font-bold hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  {checkingIdentity ? <Loader2 size={15} className="animate-spin" /> : <BadgeCheck size={15} />}
                  {checkingIdentity ? "Saving..." : "Save Nickname"}
                </button>
                <button
                  type="button"
                  onClick={resetIdentityEditor}
                  className="px-5 py-2.5 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition text-sm border border-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-policeGold to-amber-500 text-policeBlue font-bold flex items-center justify-center text-sm shrink-0 shadow-[0_0_18px_rgba(255,215,0,0.25)]">
                {studentName.trim()[0]?.toUpperCase() || "S"}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  Welcome back, {studentName.trim()}
                  {identityNotice ? <span className="ml-2 text-[10px] font-semibold text-policeGold">{identityNotice}</span> : null}
                </p>
                <p className="text-[10px] uppercase tracking-widest text-white/40 truncate">
                  {schoolName.trim() || "Signed in with your nickname"}
                </p>
              </div>
            </div>
            <button
              onClick={() => { setIdentityError(""); setShowIdentityEditor(true); }}
              className="flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-policeGold transition px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-policeGold/30"
            >
              <PencilLine size={13} /> Change
            </button>
          </div>
        )}

        {/* Privacy Notice */}
        <div className="bg-policeGold/10 border border-policeGold/20 rounded-xl p-4 flex items-start gap-3">
          <Shield size={18} className="text-policeGold shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-white/80 font-semibold">Your activity is tracked</p>
            <p className="text-xs text-white/50 mt-1">Your nickname, time spent, and scores are recorded for each drill set.</p>
          </div>
        </div>

        <ArenaJourney stacks={stacks} onOpenStack={focusStack} />

        {promotionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="flex items-center justify-between gap-3 rounded-2xl border border-policeGreen/40 bg-gradient-to-r from-policeGreen/20 via-policeGold/10 to-transparent px-4 py-3"
          >
            <p className="flex items-center gap-2 text-sm font-bold text-policeGreen">
              <Crown size={16} aria-hidden className="shrink-0" />
              {promotionNotice}
            </p>
            <button
              type="button"
              onClick={() => setPromotionNotice(null)}
              className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Nice!
            </button>
          </motion.div>
        )}

        <ArenaInsights cards={allPracticeCards} />

        <RecallStackCard studentName={studentName} schoolName={schoolName} />

        {/* ── LESSON STACKS ── */}
        {stacks.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-policeGold" />
              <h2 className="text-lg font-heading font-bold text-white">Lesson Stacks</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {stacks.map((stack) => {
                const stageNumber = resolveStackStage(stack);
                const stageLocked = lockedStageNumbers.has(stageNumber);
                const stageSummary = arenaStages.find((s) => s.stage === stageNumber);
                const stackSummary = stageSummary?.stacks.find((item) => item.stack.id === stack.id);
                const stackScorePct = stackSummary?.score ?? 0;
                const stackReady = stackSummary?.ready ?? false;
                const stackNeedsRetry = !!stackSummary && stackSummary.attempted && !stackSummary.ready;
                const expanded = !stageLocked && expandedStackId === stack.id;
                const masteredCount = stack.drillSets.filter((s) => s.mastered).length;
                const totalCount = stack.drillSets.length;
                const allMastered = totalCount > 0 && masteredCount === totalCount;

                return (
                  <motion.div
                    key={stack.id}
                    id={`stack-${stack.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`card transition-all scroll-mt-28 ${
                      expanded
                        ? "border-policeGold/50 bg-policeGold/5 shadow-[0_0_20px_rgba(255,215,0,0.1)] cursor-pointer"
                        : stageLocked
                          ? "border-white/10 bg-white/[0.02] opacity-65"
                          : stackReady
                            ? "border-policeGreen/20 bg-policeGreen/5 hover:border-policeGreen/30 cursor-pointer"
                            : "hover:border-white/20 hover:bg-white/[0.07] cursor-pointer"
                    }`}
                    onClick={() => {
                      if (!stageLocked) setExpandedStackId(expanded ? null : stack.id);
                    }}
                  >
                    {/* Stack header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                          allMastered
                            ? "bg-policeGreen/20"
                            : "bg-gradient-to-br from-policeGold/20 to-amber-600/20"
                        }`}>
                          {stack.icon || "📚"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-white leading-snug line-clamp-2">{stack.title}</h3>
                          {stack.description && (
                            <p className="text-xs text-white/50 line-clamp-1">{stack.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-[10px] text-white/40">
                              {totalCount} lesson{totalCount !== 1 ? "s" : ""}
                            </span>
                            {stageLocked ? (
                              <span className="text-[10px] font-semibold text-white/45">
                                Stage {stageNumber} locked
                              </span>
                            ) : totalCount > 0 ? (
                              <>
                                <span className={`text-[10px] font-semibold ${stackReady ? "text-policeGreen" : "text-policeGold"}`}>
                                  {stackScorePct}% stack score
                                </span>
                                {stackNeedsRetry && (
                                  <span className="text-[10px] font-semibold text-orange-300">
                                    Retry to {PROMOTION_THRESHOLD}%
                                  </span>
                                )}
                                <span className="text-[10px] text-white/40">
                                  {allMastered ? "Master of Stack" : `${masteredCount}/${totalCount} mastered`}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                         {stackReady && (
                           <Crown size={18} className="text-policeGold" />
                        )}
                        {stageLocked ? (
                          <Lock size={15} className="text-white/35" />
                        ) : (
                          <ChevronDown
                            size={16}
                            className={`text-white/30 transition-transform ${
                              expanded ? "rotate-180 text-policeGold" : ""
                            }`}
                          />
                        )}
                      </div>
                    </div>

                    {/* Mastery progress bar */}
                    {totalCount > 0 && (
                      <div className="mt-3 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${
                            stackReady ? "bg-gradient-to-r from-policeGreen via-policeGold to-policeGreen" : "bg-gradient-to-r from-policeGold to-amber-400"
                          }`}
                          initial={{ width: 0 }}
                          animate={{ width: `${stageLocked ? 0 : stackScorePct}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    )}

                    {/* Expanded lesson cards */}
                    <AnimatePresence>
                      {expanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5">
                            {stack.drillSets.map((set) => (
                              <LessonSetCard
                                key={set.id}
                                set={set}
                                isLessonCard={isLessonCard}
                                isPassageCard={isPassageCard}
                                isVocabCard={isVocabCard}
                                isCombineSeqCard={isCombineSeqCard}
                                isErrorCorrectionCard={isErrorCorrectionCard}
                                isParaGapfillCard={isParaGapfillCard}
                                isSentenceExpansionCard={isSentenceExpansionCard}
                                isSentenceExpansionMcqCard={isSentenceExpansionMcqCard}
                                isDefinitionRecallCard={isDefinitionRecallCard}
                                isSpellingQuizCard={isSpellingQuizCard}
                                isSpellingListeningCard={isSpellingListeningCard}
                                isSpellingStoryCard={isSpellingStoryCard}
                                hasRulesNote={!!getRulesNote(set)}
                                lessonBadge={lessonBadge}
                                onStartLesson={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartLesson(fullSet);
                                }}
                                onStartCombine={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartCombine(fullSet);
                                }}
                                onStartParaGapfill={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartParaGapfill(fullSet);
                                }}
                                onStartSentenceExpansion={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartSentenceExpansion(fullSet);
                                }}
                                onStartDefinitionRecall={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartDefinitionRecall(fullSet);
                                }}
                                onStartSpellingQuiz={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartSpellingQuiz(fullSet);
                                }}
                                onStartSpellingListening={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartSpellingListening(fullSet);
                                }}
                                onStartSpellingStory={() => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  handleStartSpellingStory(fullSet);
                                }}
                                onStartDrill={async () => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  await handleStartCard(fullSet);
                                }}
                                onStartPassage={async () => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  await handleStartPassage(fullSet);
                                }}
                                onStartVocab={async () => {
                                  const fullSet: DrillSet = {
                                    ...set,
                                    question_count: set.question_count,
                                    attemptHistory: set.attemptHistory ?? [],
                                    bestAttempt: set.bestAttempt ?? null,
                                    created_at: "",
                                  };
                                  await handleStartVocab(fullSet);
                                }}
                                startingDrill={startingDrill}
                              />
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── DRILL SETS (unstacked) ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <Loader2 size={32} className="text-policeGold animate-spin" />
            <p className="text-white/50 text-sm uppercase tracking-widest">Loading drill sets...</p>
          </div>
        ) : drillSets.length === 0 && stacks.length === 0 ? (
          <div className="card text-center py-16 space-y-4">
            <BookOpen size={48} className="text-white/20 mx-auto" />
            <h2 className="text-xl font-heading font-bold text-white">No Drill Sets Available</h2>
            <p className="text-white/60">No timed drills have been created yet. Check back soon!</p>
          </div>
        ) : unstackedDrillSets.length > 0 ? (
          <>
            {stacks.length > 0 && (
              <div className="flex items-center gap-2 pt-2">
                <Zap size={18} className="text-policeRed" />
                <h2 className="text-lg font-heading font-bold text-white">More Drills</h2>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {unstackedDrillSets.map((set, idx) => (
                <motion.button key={set.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedSet(selectedSet?.id === set.id ? null : set)}
                  className={`text-left card transition-all active:scale-[0.98] ${
                    selectedSet?.id === set.id
                      ? "border-policeGold/50 bg-policeGold/5 shadow-[0_0_20px_rgba(255,215,0,0.1)]"
                      : "hover:border-white/20 hover:bg-white/[0.07]"
                  }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                        set.card_type === "capitalization"
                          ? "bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-violet-300"
                          : set.card_type === "sentence_types"
                            ? "bg-gradient-to-br from-teal-500/20 to-cyan-500/20 text-teal-300"
                            : set.card_type === "sentence_combining"
                              ? "bg-gradient-to-br from-sky-500/20 to-blue-500/20 text-sky-300"
                              : set.card_type === "true_false"
                                ? "bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-300"
                              : set.card_type === "passage"
                                ? "bg-gradient-to-br from-rose-500/20 to-pink-500/20 text-rose-300"
                              : set.card_type === "vocabulary"
                                ? "bg-gradient-to-br from-amber-500/20 to-yellow-500/20 text-amber-300"
                                : "bg-gradient-to-br from-orange-500/20 to-policeRed/20 text-orange-400"
                      }`}>
                        {set.title[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{set.title}</h3>
                        <span className="text-[10px] uppercase tracking-widest text-white/40">
                          {set.subjectName} • {set.level.toUpperCase()}
                        </span>
                        {lessonBadge(set) && (
                          <span className={`ml-2 text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold ${lessonBadge(set)!.classes}`}>
                            {lessonBadge(set)!.label}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={16} className={`text-white/30 transition ${selectedSet?.id === set.id ? "rotate-90 text-policeGold" : ""}`} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <BrainCircuit size={14} className="text-blue-400 mx-auto mb-0.5" />
                      <p className="text-sm font-bold text-white">{set.question_count}</p>
                      <p className="text-[8px] uppercase tracking-widest text-white/40">{isStudyCard(set) ? "Notes" : isVocabCard(set) ? "Vocab Words" : isPassageCard(set) ? "Discussion Qs" : isLessonCard(set) ? (set.card_type === "true_false" ? "Statements" : set.card_type === "word_table" ? "Forms" : set.card_type === "spelling_dictation" ? "Words" : "Sentences") : "Questions"}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <Clock size={14} className="text-policeGold mx-auto mb-0.5" />
                      {isVocabCard(set) ? (
                        <>
                          <p className="text-sm font-bold text-white">{set.time_limit_minutes}m</p>
                          <p className="text-[8px] uppercase tracking-widest text-white/40">Study</p>
                        </>
                      ) : isPassageCard(set) ? (
                        <>
                          <p className="text-sm font-bold text-white">Self</p>
                          <p className="text-[8px] uppercase tracking-widest text-white/40">Paced</p>
                        </>
                      ) : isLessonCard(set) ? (
                        <>
                          <p className="text-sm font-bold text-white">Self</p>
                          <p className="text-[8px] uppercase tracking-widest text-white/40">Paced</p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-white">{set.time_limit_minutes}m</p>
                          <p className="text-[8px] uppercase tracking-widest text-white/40">Target</p>
                        </>
                      )}
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <Trophy size={14} className="text-policeGreen mx-auto mb-0.5" />
                      <p className="text-sm font-bold text-white">{set.totalAttempts}</p>
                      <p className="text-[8px] uppercase tracking-widest text-white/40">Attempts</p>
                    </div>
                  </div>

                  {set.mastered ? (
                    <div className="text-[10px] rounded-lg px-2 py-1.5 font-semibold bg-policeGreen/10 text-policeGreen border border-policeGreen/20 flex items-center gap-1.5">
                      <BadgeCheck size={12} /> Mastered — lesson perfected!
                    </div>
                  ) : set.bestAttempt && (
                    <div className={`text-[10px] rounded-lg px-2 py-1.5 font-semibold ${
                      set.bestAttempt.completed
                        ? "bg-policeGreen/10 text-policeGreen border border-policeGreen/20"
                        : "bg-policeGold/10 text-policeGold border border-policeGold/20"
                    }`}>
                      {set.bestAttempt.completed
                        ? isLessonCard(set)
                          ? <>Perfected in {set.bestAttempt.submissions ?? set.totalAttempts} {((set.bestAttempt.submissions ?? set.totalAttempts) === 1) ? "submission" : "submissions"}</>
                          : <>Best: {set.bestAttempt.percentage}% in {formatTime(set.bestAttempt.timeSpentSeconds)} — {set.totalAttempts} {set.totalAttempts === 1 ? "try" : "tries"}</>
                        : isLessonCard(set)
                          ? <>In progress — {set.bestAttempt.submissions ?? 0} submission{((set.bestAttempt.submissions ?? 0) === 1) ? "" : "s"}</>
                          : <>In progress...</>
                      }
                    </div>
                  )}

                  <SetAnalyticsPanel set={set} />

                  {selectedSet?.id === set.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 pt-4 border-t border-white/10">
                      {set.description && <p className="text-xs text-white/60 mb-4 line-clamp-3">{set.description}</p>}
                      {isVocabCard(set) ? (
                        <button onClick={(e) => { e.stopPropagation(); handleStartVocab(set); }}
                          className="w-full flex items-center justify-center gap-2 bg-amber-500 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                          <BookOpen size={16} /> Study Vocabulary
                        </button>
                      ) : isPassageCard(set) ? (
                        <button onClick={(e) => { e.stopPropagation(); handleStartPassage(set); }}
                          className="w-full flex items-center justify-center gap-2 bg-rose-500 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                          <BookOpen size={16} /> Read Passage
                        </button>
                      ) : isSpellingQuizCard(set) ? (
                        <button onClick={(e) => { e.stopPropagation(); handleStartSpellingQuiz(set); }}
                          className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                          <Zap size={16} /> Start 5-Minute Speed Quiz
                        </button>
                      ) : isSpellingListeningCard(set) ? (
                        <button onClick={(e) => { e.stopPropagation(); handleStartSpellingListening(set); }}
                          className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                          <Volume2 size={16} /> Start Listening Dictation
                        </button>
                      ) : isSpellingStoryCard(set) ? (
                        <button onClick={(e) => { e.stopPropagation(); handleStartSpellingStory(set); }}
                          className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                          <BookOpen size={16} /> Start Story Challenge
                        </button>
                      ) : isLessonCard(set) ? (
                        isSentenceExpansionCard(set) ? (
                          <button onClick={(e) => { e.stopPropagation(); handleStartSentenceExpansion(set); }}
                            className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                            <PenLine size={16} /> Write Sentences
                          </button>
                        ) : isParaGapfillCard(set) ? (
                          <button onClick={(e) => { e.stopPropagation(); handleStartParaGapfill(set); }}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                            <PencilLine size={16} /> Fill Blanks
                          </button>
                        ) : isCombineSeqCard(set) || isSentenceExpansionMcqCard(set) ? (
                          <button onClick={(e) => { e.stopPropagation(); handleStartCombine(set); }}
                            className="w-full flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                            <PencilLine size={16} /> Start Combining
                          </button>
                        ) : set.mastered ? (
                          <div className="grid grid-cols-2 gap-2">
                            <button onClick={(e) => { e.stopPropagation(); handleStartLesson(set, true); }}
                              className="flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                              <RotateCcw size={15} /> Practice Again
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleStartLesson(set, false); }}
                              className="flex items-center justify-center gap-2 bg-white/10 text-white font-bold py-2.5 sm:py-3 rounded-xl hover:bg-white/20 transition border border-white/10 text-xs sm:text-sm">
                              <BookOpen size={15} /> Review Lesson
                            </button>
                          </div>
                        ) : (
                          <button onClick={(e) => { e.stopPropagation(); handleStartLesson(set, false); }}
                            className="w-full flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm">
                            <PencilLine size={16} /> Start Lesson
                          </button>
                        )
                      ) : (
                        <button onClick={(e) => { e.stopPropagation(); handleStartCard(set); }}
                          disabled={startingDrill}
                          className="w-full flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-2.5 sm:py-3 rounded-xl hover:brightness-110 transition text-xs sm:text-sm disabled:opacity-60 disabled:cursor-not-allowed">
                          {startingDrill ? <Loader2 size={16} className="animate-spin" /> : getRulesNote(set) ? <BookOpen size={16} /> : <Zap size={16} />} {startingDrill ? "Starting..." : getRulesNote(set) ? "Study Rules First" : "Start Drill"}
                        </button>
                      )}
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    );
  }

  // ── RULES STUDY PHASE (quiz card with an attached rules note) ──
  if (phase === "rules_study" && selectedSet) {
    const rulesNote = getRulesNote(selectedSet);
    if (rulesNote) {
      return (
        <RulesStudyScreen
          key={selectedSet.id}
          title={rulesNote.title}
          description={rulesNote.description}
          blocks={rulesNote.blocks}
          questionCount={selectedSet.question_count}
          timeLimitMinutes={selectedSet.time_limit_minutes}
          starting={startingDrill}
          studyOnly={isStudyCard(selectedSet)}
          onStart={() => (isStudyCard(selectedSet) ? handleFinishStudy() : handleStartDrill())}
          onBack={() => {
            setPhase("select");
            setSelectedSet(null);
            loadDrillSets();
            loadStacks();
          }}
        />
      );
    }
  }

  // ── PLAYING PHASE ──
  if (phase === "playing" && questions.length > 0) {
    const currentQ = questions[currentIndex];
    const timeStatus = getTimeStatus();
    const targetSeconds = selectedSet ? selectedSet.time_limit_minutes * 60 : 0;
    const isOverTime = elapsedSeconds > targetSeconds && targetSeconds > 0;
    const progressPercent = ((currentIndex + 1) / questions.length) * 100;

    return (
      <div className="space-y-6 pb-10">
        {/* Timer & Stats Bar */}
        <div className="sticky top-0 z-30 bg-[#030712]/80 backdrop-blur-xl border-b border-white/10 -mx-4 px-3 sm:px-4 py-2.5 sm:py-3">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-3 gap-y-1.5 sm:gap-y-2">
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <button
                onClick={() => {
                  if (timerRef.current) clearInterval(timerRef.current);
                  if (warningTimerRef.current) clearInterval(warningTimerRef.current);
                  timerRef.current = null;
                  warningTimerRef.current = null;
                  sessionSetIdRef.current = null;
                  setSessionResults([]);
                  setAttemptId(null);
                  setQuestions([]);
                  setSelectedSet(null);
                  setPhase("select");
                  loadDrillSets();
                  loadStacks();
                }}
                className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm text-white/60 hover:text-white transition shrink-0"
              >
                <ArrowLeft size={16} /> <span className="hidden sm:inline">Back to Drills</span>
              </button>
              <span className="text-[10px] sm:text-xs uppercase tracking-widest bg-white/10 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-white/50">
                Q {currentIndex + 1}/{questions.length}
              </span>
              <div className={`flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 ${timeStatus.bg}`}>
                <timeStatus.icon size={14} className={timeStatus.color} />
                <span className={`text-xs sm:text-sm font-bold font-mono ${timeStatus.color}`}>{formatTime(elapsedSeconds)}</span>
                {targetSeconds > 0 && (
                  <span className={`text-[10px] sm:text-xs ${isOverTime ? "text-policeRed/60" : "text-white/40"}`}>/ {formatTime(targetSeconds)}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {getRulesNote(selectedSet) && (
                <button
                  onClick={() => setShowRules((v) => !v)}
                  className={`flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest transition ${
                    showRules ? "bg-amber-500/20 text-amber-300" : "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white"
                  }`}
                  title="Open the rules note"
                >
                  <BookOpen size={12} /> Laws
                </button>
              )}
              <span className="text-[10px] sm:text-xs text-policeGreen font-semibold bg-policeGreen/10 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">{correctCount} correct</span>
              <span className="hidden md:inline-flex text-xs uppercase tracking-widest bg-white/10 px-2 py-1 rounded-full text-white/50 truncate max-w-[220px]">
                {selectedSet?.title}
              </span>
            </div>
          </div>
          <div className="max-w-3xl mx-auto mt-2 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${isOverTime ? "bg-policeRed" : "bg-gradient-to-r from-policeGold to-policeGreen"}`}
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Rules note reference (quiz cards that carry one) */}
        {getRulesNote(selectedSet) && showRules && (
          <div className="max-w-3xl mx-auto card space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300 shrink-0">
                  <BookOpen size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-heading font-bold text-white truncate">{getRulesNote(selectedSet)!.title}</h3>
                  <p className="text-[10px] uppercase tracking-widest text-white/40">Rules Reference — the clock keeps running</p>
                </div>
              </div>
              <button onClick={() => setShowRules(false)} className="p-2 rounded-lg bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition shrink-0">
                <ChevronDown size={16} />
              </button>
            </div>
            <LessonBlocks blocks={getRulesNote(selectedSet)!.blocks} />
          </div>
        )}

        {/* Over-time Warning */}
        <AnimatePresence>
          {showWarning && isOverTime && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="max-w-3xl mx-auto bg-policeRed/10 border-2 border-policeRed/30 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={20} className="text-policeRed shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-policeRed">Time's up! ⏰</p>
                <p className="text-xs text-white/70 mt-1">
                  You should have completed all questions in {formatTime(targetSeconds)}. 
                  You're at {formatTime(elapsedSeconds)}. Pick up the pace!
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Persistent over-time banner */}
        {isOverTime && !showWarning && (
          <div className="max-w-3xl mx-auto bg-policeRed/5 border border-policeRed/20 rounded-xl px-4 py-2 flex items-center gap-2 text-xs">
            <Hourglass size={14} className="text-policeRed" />
            <span className="text-policeRed font-semibold">Over target time ({formatTime(targetSeconds)})</span>
            <span className="text-white/40">— Keep going, you're at {formatTime(elapsedSeconds)}</span>
          </div>
        )}

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}>
            <QuestionCard question={currentQ} stickers={[]} onAnswer={handleAnswer} onNext={handleNext} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ── VOCABULARY CARD PHASE ──
  if (phase === "vocabulary" && selectedSet) {
    // Parse exercise data from lesson_content JSON:
    // a plain array = fill-in-the-gap chunks; an object with matchQuestions =
    // matching exercise options.
    let gapChunks: { text: string; gapWord: string | null }[] | undefined;
    let matchQuestions: { word: string; options: string[]; answerIndex: number }[] | undefined;
    try {
      if (selectedSet.lesson_content) {
        const parsed = JSON.parse(selectedSet.lesson_content);
        if (Array.isArray(parsed)) {
          gapChunks = parsed;
        } else if (parsed && Array.isArray(parsed.matchQuestions)) {
          matchQuestions = parsed.matchQuestions;
        }
      }
    } catch { /* no embedded exercise */ }

    return (
      <VocabularyCard
        set={selectedSet}
        words={vocabWords}
        studentName={studentName}
        gapChunks={gapChunks}
        flashMode={selectedSet.capitalization_slug === "flash"}
        matchingMode={selectedSet.capitalization_slug === "matching"}
        blanksMode={selectedSet.capitalization_slug === "blanks"}
        matchQuestions={matchQuestions}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          setVocabWords([]);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── SPELLING BEE CARD PHASE ──
  if (phase === "spelling" && selectedSet) {
    // Parse the 6 category names/descriptions from lesson_content JSON
    let spellingCategories: { name: string; description: string }[] = [];
    try {
      if (selectedSet.lesson_content) {
        const parsed = JSON.parse(selectedSet.lesson_content);
        if (parsed && Array.isArray(parsed.categories)) {
          spellingCategories = parsed.categories;
        }
      }
    } catch { /* no category metadata */ }

    return (
      <SpellingCard
        set={selectedSet}
        words={vocabWords}
        studentName={studentName}
        categories={spellingCategories}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          setVocabWords([]);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── PASSAGE CARD PHASE ──
  if (phase === "passage" && selectedSet) {
    return (
      <PassageCard
        set={selectedSet}
        questions={passageQuestions}
        studentName={studentName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          setPassageQuestions([]);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── LESSON CARD PHASE ──
  if (phase === "lesson" && selectedSet) {
    return (
      <LessonCard
        key={lessonFresh ? "fresh" : "review"}
        set={selectedSet}
        studentName={studentName}
        schoolName={schoolName}
        freshStart={lessonFresh}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          setLessonFresh(false);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── COMBINE CARD PHASE ──
  if (phase === "combine" && selectedSet) {
    return (
      <CombineCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── PARA GAPFILL PHASE ──
  if (phase === "para_gapfill" && selectedSet) {
    return (
      <ParaGapfillCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── SENTENCE EXPANSION PHASE ──
  if (phase === "sentence_expansion" && selectedSet) {
    return (
      <SentenceExpansionCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── DEFINITION RECALL PHASE ──
  if (phase === "definition_recall" && selectedSet) {
    return (
      <DefinitionRecallCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        schoolName={schoolName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── SPELLING SPEED QUIZ PHASE (5-minute timed run) ──
  if (phase === "spelling_quiz" && selectedSet) {
    return (
      <SpellingQuizCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        schoolName={schoolName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── WORD VAULT ACTIVITY A PHASE (listen & type) ──
  if (phase === "spelling_listening" && selectedSet) {
    return (
      <SpellingListeningCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        schoolName={schoolName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── WORD VAULT ACTIVITY B PHASE (story gap-fill) ──
  if (phase === "spelling_story" && selectedSet) {
    return (
      <SpellingStoryCard
        key={selectedSet.id}
        set={selectedSet}
        studentName={studentName}
        schoolName={schoolName}
        onDone={() => {
          setPhase("select");
          setSelectedSet(null);
          loadDrillSets();
          loadStacks();
        }}
      />
    );
  }

  // ── RESULTS PHASE ──
  if (phase === "results") {
    const total = questions.length;
    const missed = Math.max(total - correctCount, 0);
    const mastered = total > 0 && correctCount === total;
    const percentage = Math.round((correctCount / Math.max(total, 1)) * 100);
    const passed = percentage >= 60;
    const resultStack = selectedSet ? findCardStack(stacks, selectedSet.id) : null;
    const promotionCreditEarned = percentage >= PROMOTION_THRESHOLD;
    const targetSeconds = selectedSet ? selectedSet.time_limit_minutes * 60 : 0;
    const isWithinTime = elapsedSeconds <= targetSeconds;

    // Try counter + improvement comparison against the previous try
    const dbScores = selectedSet?.attemptHistory ?? [];
    const allPct = [...dbScores.map((a) => a.percentage), ...sessionResults.map((r) => r.pct)];
    const tryNumber = resultTryNumber ?? Math.max(allPct.length, 1);
    const prevPct = resultPrevPct ?? (allPct.length >= 2 ? allPct[allPct.length - 2] : null);

    let improvement: { icon: LucideIcon; color: string; title: string; body: string } | null = null;
    if (prevPct !== null) {
      if (percentage > prevPct) {
        improvement = {
          icon: TrendingUp,
          color: "text-policeGreen",
          title: `Big improvement! ${prevPct}% → ${percentage}%`,
          body: "You're getting sharper with every try. Keep this momentum and you'll master this card! 🔥",
        };
      } else if (percentage < prevPct) {
        improvement = {
          icon: TrendingDown,
          color: "text-orange-400",
          title: `Slight dip: ${prevPct}% → ${percentage}%`,
          body: "Don't worry — review the debriefs after each question and try again. You've scored better before, so you can do it again! 💪",
        };
      } else {
        improvement = {
          icon: Minus,
          color: "text-policeGold",
          title: `Same score as your last try (${percentage}%)`,
          body: "You're consistent — now let's make that final push to answer everything correctly! 🎯",
        };
      }
    }

    const goAllDrills = () => {
      setPhase("select");
      setSelectedSet(null);
      // The DB now has these attempts — clear session tracking so try numbers
      // don't double-count when the same card is re-entered from the list.
      sessionSetIdRef.current = null;
      setSessionResults([]);
      loadDrillSets();
      loadStacks();
    };

    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl mx-auto space-y-8">
        <div className="card relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-2 ${mastered ? "bg-gradient-to-r from-policeGreen via-policeGold to-policeGreen" : passed && isWithinTime ? "bg-gradient-to-r from-policeGreen via-policeGold to-policeGreen" : "bg-gradient-to-r from-orange-500 to-policeRed"}`}></div>
          <div className="text-center space-y-6 pt-8">
            <div className="inline-flex p-6 bg-white/5 rounded-full">
              {mastered ? <Trophy size={64} className="text-policeGold" /> :
               passed && isWithinTime ? <Target size={64} className="text-policeGreen" /> :
               <RotateCcw size={64} className="text-orange-400" />}
            </div>
            <div>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white mb-2">
                {mastered ? "🏆 Card Mastered!" :
                 passed ? "✅ Almost There!" :
                 "💪 Keep Pushing!"}
              </h2>
              <p className="text-white/60 text-lg">
                {selectedSet?.title} • {total} questions
              </p>
              <span className="inline-flex items-center gap-1.5 mt-3 text-[10px] uppercase tracking-widest bg-white/10 text-white/60 px-3 py-1 rounded-full">
                <Flame size={12} className="text-orange-400" /> Try #{tryNumber} of this card
              </span>
            </div>

            {/* Correct / Missed breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
              <div className="bg-policeGreen/5 rounded-xl p-4 border border-policeGreen/20">
                <p className="text-[9px] uppercase tracking-widest text-white/50 mb-1">✓ Correct</p>
                <p className="text-2xl font-bold text-policeGreen">{correctCount}/{total}</p>
              </div>
              <div className={`rounded-xl p-4 border ${missed === 0 ? "bg-policeGreen/5 border-policeGreen/20" : "bg-policeRed/10 border-policeRed/20"}`}>
                <p className="text-[9px] uppercase tracking-widest text-white/50 mb-1">✗ Missed</p>
                <p className={`text-2xl font-bold ${missed === 0 ? "text-policeGreen" : "text-policeRed"}`}>{missed}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <p className="text-[9px] uppercase tracking-widest text-white/50 mb-1">Percent</p>
                <p className={`text-2xl font-bold ${passed ? "text-policeGold" : "text-policeRed"}`}>{percentage}%</p>
              </div>
              <div className={`rounded-xl p-4 border ${isWithinTime ? "bg-policeGreen/5 border-policeGreen/20" : "bg-policeRed/5 border-policeRed/20"}`}>
                <p className="text-[9px] uppercase tracking-widest text-white/50 mb-1">Your Time</p>
                <p className={`text-2xl font-bold font-mono ${isWithinTime ? "text-policeGreen" : "text-policeRed"}`}>{formatTime(elapsedSeconds)}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <p className="text-[9px] uppercase tracking-widest text-white/50 mb-1">Target</p>
                <p className="text-2xl font-bold text-white/70 font-mono">{formatTime(targetSeconds)}</p>
              </div>
            </div>

            {/* Mastery vs repractice call-to-action */}
            {mastered ? (
              <div className="bg-policeGreen/10 border border-policeGreen/30 rounded-2xl p-5">
                <p className="text-sm font-bold text-policeGreen">
                  🎉 Perfect score! You answered every single question correctly.
                </p>
                <p className="text-xs text-white/60 mt-1">
                  This card is now <span className="text-policeGreen font-semibold">successfully studied</span>. Keep this standard for the rest of your drills! 🏆
                </p>
              </div>
            ) : (
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-5">
                <p className="text-sm font-bold text-orange-400">
                  You missed {missed} {missed === 1 ? "question" : "questions"} out of {total}.
                </p>
                <p className="text-xs text-white/60 mt-1">
                  This card isn't studied yet — repractice until you answer <span className="text-orange-400 font-semibold">all {total} correctly</span> and master it! 🎯
                </p>
              </div>
            )}

            {/* Improvement feedback vs previous try */}
            {improvement && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-start gap-3 text-left">
                <improvement.icon size={20} className={`${improvement.color} shrink-0 mt-0.5`} />
                <div>
                  <p className={`text-sm font-bold ${improvement.color}`}>{improvement.title}</p>
                  <p className="text-xs text-white/60 mt-1">{improvement.body}</p>
                </div>
              </div>
            )}

            {/* Arena promotion credit for the stack that holds this card */}
            {resultStack && (
              <div
                className={`rounded-xl p-4 flex items-start gap-3 text-left border ${
                  promotionCreditEarned
                    ? "bg-policeGreen/10 border-policeGreen/25"
                    : "bg-policeGold/10 border-policeGold/25"
                }`}
              >
                {promotionCreditEarned ? (
                  <BadgeCheck size={18} className="text-policeGreen shrink-0 mt-0.5" />
                ) : (
                  <RotateCcw size={18} className="text-policeGold shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`text-sm font-bold ${promotionCreditEarned ? "text-policeGreen" : "text-policeGold"}`}>
                    {promotionCreditEarned
                      ? `Promotion credit secured for ${resultStack.title}`
                      : `Reach ${PROMOTION_THRESHOLD}% on ${resultStack.title} to earn promotion credit`}
                  </p>
                  <p className="text-xs text-white/60 mt-1">
                    {promotionCreditEarned
                      ? `Every stack in Stage ${resolveStackStage(resultStack)} needs ${PROMOTION_THRESHOLD}% or better. Check the Arena Journey to see what's left.`
                      : `Your best attempt counts — retry this card and lift every stack in Stage ${resolveStackStage(resultStack)} to ${PROMOTION_THRESHOLD}% or higher.`}
                  </p>
                </div>
              </div>
            )}

            {/* Mastery progress bar when not yet mastered */}
            {!mastered && (
              <div className="text-left">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="uppercase tracking-widest text-white/50 text-[10px]">Mastery progress</span>
                  <span className="text-white/70 font-semibold">{correctCount}/{total} correct · {missed} to go</span>
                </div>
                <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-policeGold to-policeGreen"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                <p className="text-[11px] text-white/40 mt-2">
                  You need {missed} more correct {missed === 1 ? "answer" : "answers"} to master this card. Keep repracticing to boost your understanding! 🧠
                </p>
              </div>
            )}

            {!isWithinTime && (
              <div className="bg-policeRed/10 border border-policeRed/20 rounded-xl p-4 flex items-start gap-3">
                <Clock size={18} className="text-policeRed shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm font-bold text-policeRed">Exceeded time limit</p>
                  <p className="text-xs text-white/60 mt-1">
                    You took {formatTime(elapsedSeconds)} — {formatTime(elapsedSeconds - targetSeconds)} over the {formatTime(targetSeconds)} target. 
                    Try again for a faster time!
                  </p>
                </div>
              </div>
            )}

            {warningsCount > 0 && (
              <div className="bg-policeGold/10 border border-policeGold/20 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle size={18} className="text-policeGold shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm font-bold text-policeGold">{warningsCount} warning{warningsCount > 1 ? "s" : ""} received</p>
                  <p className="text-xs text-white/60 mt-1">Try to stay within the time limit next time!</p>
                </div>
              </div>
            )}

            {isWithinTime && passed && !mastered && (
              <div className="bg-policeGreen/10 border border-policeGreen/20 rounded-xl p-4 text-center">
                <Sparkles size={18} className="text-policeGreen mx-auto mb-1" />
                <p className="text-sm font-bold text-policeGreen">Excellent speed and accuracy — now go get that perfect score!</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              {mastered ? (
                <>
                  <button onClick={goAllDrills}
                    disabled={startingDrill}
                    className="flex-1 flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-3 sm:py-4 rounded-xl hover:brightness-110 transition disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm">
                    <ArrowLeft size={18} /> All Drills
                  </button>
                  <button onClick={() => handleStartDrill(selectedSet)}
                    disabled={startingDrill}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white font-bold py-3 sm:py-4 rounded-xl hover:bg-white/20 transition border border-white/10 disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm">
                    {startingDrill ? <Loader2 size={18} className="animate-spin" /> : <RotateCcw size={18} />} {startingDrill ? "Restarting..." : "Practice Again"}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => handleStartDrill(selectedSet)}
                    disabled={startingDrill}
                    className={`flex-[2] flex items-center justify-center gap-2 bg-policeGold text-policeBlue font-bold py-3 sm:py-4 rounded-xl hover:brightness-110 transition disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm ${startingDrill ? "" : "animate-pulse"}`}>
                    {startingDrill ? <Loader2 size={18} className="animate-spin" /> : <RotateCcw size={18} />} {startingDrill ? "Repracticing..." : "🔁 Repractice This Card"}
                  </button>
                  <button onClick={goAllDrills}
                    disabled={startingDrill}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 text-white font-bold py-3 sm:py-4 rounded-xl hover:bg-white/20 transition border border-white/10 disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm">
                    <ArrowLeft size={18} /> All Drills
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
}

// ── LESSON SET CARD (used inside stacks) ──
function LessonSetCard({
  set,
  isLessonCard,
  isPassageCard,
  isVocabCard,
  isCombineSeqCard,
  isErrorCorrectionCard,
  isParaGapfillCard,
  isSentenceExpansionCard,
  isSentenceExpansionMcqCard,
  isDefinitionRecallCard,
  isSpellingQuizCard,
  isSpellingListeningCard,
  isSpellingStoryCard,
  hasRulesNote,
  lessonBadge,
  onStartLesson,
  onStartCombine,
  onStartParaGapfill,
  onStartSentenceExpansion,
  onStartDefinitionRecall,
  onStartSpellingQuiz,
  onStartSpellingListening,
  onStartSpellingStory,
  onStartDrill,
  onStartPassage,
  onStartVocab,
  startingDrill,
}: {
  set: StackDrillSet;
  isLessonCard: (s: any) => boolean;
  isPassageCard: (s: any) => boolean;
  isVocabCard: (s: any) => boolean;
  isCombineSeqCard: (s: any) => boolean;
  isErrorCorrectionCard: (s: any) => boolean;
  isParaGapfillCard: (s: any) => boolean;
  isSentenceExpansionCard: (s: any) => boolean;
  isSentenceExpansionMcqCard: (s: any) => boolean;
  isDefinitionRecallCard: (s: any) => boolean;
  isSpellingQuizCard: (s: any) => boolean;
  isSpellingListeningCard: (s: any) => boolean;
  isSpellingStoryCard: (s: any) => boolean;
  hasRulesNote: boolean;
  lessonBadge: (s: any) => { label: string; classes: string } | null;
  onStartLesson: () => void;
  onStartCombine: () => void;
  onStartParaGapfill: () => void;
  onStartSentenceExpansion: () => void;
  onStartDefinitionRecall: () => void;
  onStartSpellingQuiz: () => void;
  onStartSpellingListening: () => void;
  onStartSpellingStory: () => void;
  onStartDrill: () => void;
  onStartPassage: () => void;
  onStartVocab: () => void;
  startingDrill: boolean;
}) {
  const badge = lessonBadge(set);
  // ALOC cards are named "<Exam> — <Topic> — Set N (N questions)". Inside the
  // topic stack the topic is already shown, so display the short set label.
  const alocSuffix = /^(JAMB|WAEC) /.test(set.title)
    ? set.title.split(" — ").pop()
    : null;
  const displayTitle = alocSuffix || set.title;
  const { bestPct, attempts } = getSetAnalytics(set);
  const cardScore = set.mastered
    ? 100
    : set.spellingProgress?.percent ?? set.wordVaultProgress?.percent ?? bestPct;
  const cardStarted =
    attempts > 0 || !!set.spellingProgress?.started || !!set.wordVaultProgress?.started;
  const needsRetry = cardStarted && !set.mastered && cardScore < PROMOTION_THRESHOLD;

  return (
      <div
      className={`rounded-xl border p-3.5 transition-all ${
        set.mastered
          ? "bg-policeGreen/10 border-policeGreen/30"
          : "bg-white/5 border-white/10 hover:border-policeGold/30"
      }`}
      >
      {set.mastered && (
        <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-policeGold">
          <BadgeCheck size={12} /> Card Mastered
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white truncate">{displayTitle}</h4>
                             {set.mastered && <BadgeCheck size={14} className="text-policeGold shrink-0" />}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {badge && (
              <span className={`text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-full font-bold ${badge.classes}`}>
                {badge.label}
              </span>
            )}
            <span className="text-[10px] text-white/40">
              {set.card_type === "study" ? "Unit notes" : set.card_type === "definition_recall" ? <>{set.question_count} words • 3 stages</> : set.card_type === "spelling_quiz" ? <>{set.question_count} words • 5 min run{set.spellingProgress ? <> • <span className="text-sky-300">{set.spellingProgress.percent}% learned</span></> : null}</> : set.card_type === "spelling_listening" ? <>{set.question_count} sentences • listen &amp; type</> : set.card_type === "spelling_story" ? <>6 chapters • {set.question_count} gaps</> : <>{set.question_count} {isVocabCard(set) ? (set.capitalization_slug === "spelling" ? "words • 6 stages" : "words") : isPassageCard(set) ? "discussion qs" : isLessonCard(set) ? (set.card_type === "true_false" ? "statements" : set.card_type === "word_table" ? "forms" : set.card_type === "spelling_dictation" ? "words • 6 stages" : "sentences") : "questions"}</>}
            </span>
            {needsRetry && (
              <span className="inline-flex items-center gap-1 rounded-full border border-orange-400/30 bg-orange-400/10 px-2 py-0.5 text-[9px] font-bold text-orange-300">
                <RotateCcw size={9} aria-hidden /> {cardScore}% · retry to {PROMOTION_THRESHOLD}%
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (isVocabCard({ card_type: set.card_type })) {
              onStartVocab();
            } else if (isPassageCard({ card_type: set.card_type })) {
              onStartPassage();
            } else if (isSentenceExpansionCard({ card_type: set.card_type })) {
              onStartSentenceExpansion();
            } else if (isDefinitionRecallCard({ card_type: set.card_type })) {
              onStartDefinitionRecall();
            } else if (isSpellingQuizCard({ card_type: set.card_type })) {
              onStartSpellingQuiz();
            } else if (isSpellingListeningCard({ card_type: set.card_type })) {
              onStartSpellingListening();
            } else if (isSpellingStoryCard({ card_type: set.card_type })) {
              onStartSpellingStory();
            } else if (isParaGapfillCard({ card_type: set.card_type })) {
              onStartParaGapfill();
            } else if (isCombineSeqCard({ card_type: set.card_type }) || isErrorCorrectionCard({ card_type: set.card_type }) || isSentenceExpansionMcqCard({ card_type: set.card_type })) {
              onStartCombine();
            } else if (isLessonCard({ card_type: set.card_type })) {
              onStartLesson();
            } else {
              onStartDrill();
            }
          }}
          disabled={startingDrill}
          className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
            set.mastered
              ? "bg-policeGreen/20 text-policeGreen hover:bg-policeGreen/30"
              : "bg-policeGold text-policeBlue hover:brightness-110"
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {set.mastered ? (
            <>
              <RotateCcw size={13} />
              {set.capitalization_slug === "spelling" ? "Spell Again" : isVocabCard({ card_type: set.card_type }) ? "Study Again" : isPassageCard({ card_type: set.card_type }) ? "Read Again" : isSentenceExpansionCard({ card_type: set.card_type }) ? "Write Again" : isParaGapfillCard({ card_type: set.card_type }) ? "Practice Again" : isErrorCorrectionCard({ card_type: set.card_type }) ? "Practice Again" : isCombineSeqCard({ card_type: set.card_type }) ? "Practice Again" : isSentenceExpansionMcqCard({ card_type: set.card_type }) ? "Practice Again" : isDefinitionRecallCard({ card_type: set.card_type }) ? "Recall Again" : isSpellingQuizCard({ card_type: set.card_type }) ? "Quiz Again" : isSpellingListeningCard({ card_type: set.card_type }) ? "Listen Again" : isSpellingStoryCard({ card_type: set.card_type }) ? "Listen Again" : isLessonCard({ card_type: set.card_type }) ? "Practice" : hasRulesNote ? "Study Again" : "Retake"}
            </>
          ) : needsRetry ? (
            <>
              <RotateCcw size={13} />
              Retry
            </>
          ) : (
            <>
              {set.capitalization_slug === "spelling" ? <Volume2 size={13} /> : isVocabCard({ card_type: set.card_type }) ? <BookOpen size={13} /> : isPassageCard({ card_type: set.card_type }) ? <BookOpen size={13} /> : isDefinitionRecallCard({ card_type: set.card_type }) ? <BrainCircuit size={13} /> : isSpellingQuizCard({ card_type: set.card_type }) ? <Zap size={13} /> : isSpellingListeningCard({ card_type: set.card_type }) ? <Volume2 size={13} /> : isSpellingStoryCard({ card_type: set.card_type }) ? <BookOpen size={13} /> : isLessonCard({ card_type: set.card_type }) ? <PencilLine size={13} /> : hasRulesNote ? <BookOpen size={13} /> : <Zap size={13} />}
              {set.capitalization_slug === "spelling" ? "Spell" : isVocabCard({ card_type: set.card_type }) ? "Study" : isPassageCard({ card_type: set.card_type }) ? "Read" : isSentenceExpansionCard({ card_type: set.card_type }) ? "Write" : isParaGapfillCard({ card_type: set.card_type }) ? "Fill Blanks" : isErrorCorrectionCard({ card_type: set.card_type }) ? "Correct" : isCombineSeqCard({ card_type: set.card_type }) ? "Combine" : isSentenceExpansionMcqCard({ card_type: set.card_type }) ? "Choose" : isDefinitionRecallCard({ card_type: set.card_type }) ? "Recall" : isSpellingQuizCard({ card_type: set.card_type }) ? "Speed Quiz" : isSpellingListeningCard({ card_type: set.card_type }) ? "Listen" : isSpellingStoryCard({ card_type: set.card_type }) ? "Story" : isLessonCard({ card_type: set.card_type }) ? "Start" : hasRulesNote ? "Study" : "Drill"}
            </>
          )}
        </button>
      </div>
      <SetAnalyticsPanel set={set} compact />
    </div>
  );
}

// ── PER-STUDENT ANALYTICS (used on stack cards and drill cards) ──
function TryHistoryChips({ history }: { history: DrillAttemptHistory[] }) {
  if (!history.length) return null;
  const recent = history.slice(-6);
  const hidden = history.length - recent.length;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {hidden > 0 && (
        <span className="text-[9px] text-white/35 font-semibold">+{hidden} earlier</span>
      )}
      {recent.map((h) => (
        <span
          key={h.tryNumber}
          title={`Try ${h.tryNumber}: ${h.percentage}%${h.mastered ? " — mastered" : h.completed ? " — completed" : " — quit/in progress"}`}
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
            h.mastered
              ? "bg-policeGreen/15 text-policeGreen border-policeGreen/30"
              : h.completed
                ? "bg-policeGold/10 text-policeGold border-policeGold/25"
                : "bg-white/5 text-white/50 border-white/10"
          }`}
        >
          {h.mastered && <BadgeCheck size={9} />}
          Try {h.tryNumber}: {h.percentage}%
        </span>
      ))}
    </div>
  );
}

function SetAnalyticsPanel({
  set,
  compact = false,
}: {
  set: {
    mastered?: boolean;
    totalAttempts?: number;
    attemptHistory?: DrillAttemptHistory[];
    bestAttempt?: DrillSet["bestAttempt"];
    spellingProgress?: CardProgressSummary;
    wordVaultProgress?: CardProgressSummary;
  };
  compact?: boolean;
}) {
  const { history, bestPct, avgPct, bestTime, attempts } = getSetAnalytics(set);
  const progress = set.spellingProgress || set.wordVaultProgress || null;
  const hasAnalytics = attempts > 0 || history.length > 0 || !!set.mastered || !!progress?.started;
  if (!hasAnalytics) return null;

  const barPct = set.mastered ? 100 : Math.max(0, Math.min(100, bestPct));
  const progressPct = progress ? progress.percent : barPct;

  return (
    <div className={`${compact ? "mt-2.5 pt-2.5 border-t border-white/10" : "mt-3"} space-y-2`}>
      {progress?.started && (
        <div>
          <div className="flex items-center justify-between text-[9px] mb-1">
            <span className="uppercase tracking-widest text-white/40">
              {progress.mastered ? "Mastered" : "Words learned"}
            </span>
            <span className="text-sky-300 font-semibold">
              {progress.learnedWords}/{progress.totalWords} · {progress.percent}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-policeGold transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}
      {!progress && (
        <div>
          <div className="flex items-center justify-between text-[9px] mb-1">
            <span className="uppercase tracking-widest text-white/40">
              {set.mastered ? "Mastered" : "Best score"}
            </span>
            <span className={set.mastered ? "text-policeGreen font-semibold" : "text-policeGold font-semibold"}>
              {set.mastered ? "100%" : `${bestPct}%`}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                set.mastered
                  ? "bg-gradient-to-r from-policeGreen to-policeGold"
                  : "bg-gradient-to-r from-policeGold to-amber-400"
              }`}
              style={{ width: `${barPct}%` }}
            />
          </div>
        </div>
      )}
      <div className="grid grid-cols-3 gap-1.5">
        <div className="rounded-lg bg-white/5 border border-white/5 px-2 py-1.5 text-center">
          <p className="text-xs font-bold text-white leading-tight">
            {attempts > 0 ? attempts : progress?.started ? "—" : 0}
          </p>
          <p className="text-[8px] uppercase tracking-widest text-white/40">
            {attempts === 1 ? "Attempt" : "Attempts"}
          </p>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/5 px-2 py-1.5 text-center">
          <p className="text-xs font-bold text-policeGold leading-tight">
            {progress ? `${progress.percent}%` : `${avgPct}%`}
          </p>
          <p className="text-[8px] uppercase tracking-widest text-white/40">
            {progress ? "Learned" : "Avg score"}
          </p>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/5 px-2 py-1.5 text-center">
          <p className="text-xs font-bold text-white leading-tight">
            {bestTime > 0 ? formatDuration(bestTime) : set.mastered ? "Done" : "—"}
          </p>
          <p className="text-[8px] uppercase tracking-widest text-white/40">Best time</p>
        </div>
      </div>
      {history.length > 0 && <TryHistoryChips history={history} />}
    </div>
  );
}
