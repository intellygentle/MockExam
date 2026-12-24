import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PROMOTION_THRESHOLD,
  buildArenaInsights,
  buildArenaStages,
  cardBestScore,
  cardNeedsRetry,
  currentArenaStage,
  resolveStackStage,
  stackScore,
} from "../src/lib/arena-stages.ts";

const card = (id, overrides = {}) => ({
  id,
  time_limit_minutes: 5,
  attemptHistory: [],
  bestAttempt: null,
  ...overrides,
});

const doneAttempt = (percentage, extra = {}) => ({
  tryNumber: 1,
  completed: true,
  percentage,
  timeSpentSeconds: 60,
  ...extra,
});

test("a card's best score comes from completed attempts, progress and mastery", () => {
  assert.equal(cardBestScore(card(1)), 0);
  assert.equal(
    cardBestScore(card(1, { bestAttempt: { completed: false, percentage: 100 } })),
    0,
    "quit attempts do not count"
  );
  assert.equal(cardBestScore(card(1, { bestAttempt: { completed: true, percentage: 82 } })), 82);
  assert.equal(cardBestScore(card(1, { spellingProgress: { percent: 64 } })), 64);
  assert.equal(cardBestScore(card(1, { mastered: true })), 100);
});

test("a card below the promotion threshold is flagged for retry", () => {
  const low = card(1, { attemptHistory: [doneAttempt(70)], bestAttempt: { completed: true, percentage: 70 } });
  const high = card(2, { attemptHistory: [doneAttempt(95)], bestAttempt: { completed: true, percentage: 95 } });
  assert.equal(cardNeedsRetry(low), true);
  assert.equal(cardNeedsRetry(high), false);
  assert.equal(cardNeedsRetry(card(3)), false, "unattempted cards are not retries");
});

test("stack score is the average of its card best scores", () => {
  const stack = {
    id: 1,
    title: "Stack",
    drillSets: [
      card(1, { bestAttempt: { completed: true, percentage: 100 } }),
      card(2, { bestAttempt: { completed: true, percentage: 80 } }),
    ],
  };
  assert.equal(stackScore(stack), 90);
});

test("a stage unlocks only after every stack in the previous stage reaches 90%", () => {
  const readyStack = (id, stage) => ({
    id,
    title: `Stack ${id}`,
    stage,
    drillSets: [card(id, { bestAttempt: { completed: true, percentage: 95 } })],
  });
  const lowStack = (id, stage) => ({
    id,
    title: `Stack ${id}`,
    stage,
    drillSets: [card(id, { bestAttempt: { completed: true, percentage: 70 } })],
  });

  const locked = buildArenaStages([lowStack(1, 1), readyStack(2, 2)]);
  assert.equal(locked[0].unlocked, true);
  assert.equal(locked[0].complete, false);
  assert.equal(locked[1].unlocked, false);
  assert.equal(currentArenaStage(locked)?.stage, 1);

  const unlocked = buildArenaStages([readyStack(1, 1), lowStack(2, 2)]);
  assert.equal(unlocked[0].complete, true);
  assert.equal(unlocked[1].unlocked, true);
  assert.equal(currentArenaStage(unlocked)?.stage, 2);

  assert.equal(PROMOTION_THRESHOLD, 90);
});

test("stacks without a database stage fall back to the built-in ladder", () => {
  assert.equal(resolveStackStage({ id: 16, title: "JAMB Vocabulary", drillSets: [] }), 3);
  assert.equal(resolveStackStage({ id: 7, title: "Mockingbird", drillSets: [] }), 5);
  assert.equal(resolveStackStage({ id: 999, title: "New stack", drillSets: [] }), 1);
  assert.equal(resolveStackStage({ id: 999, title: "Assigned", stage: 4, drillSets: [] }), 4);
});

test("insights track retries, consistency, concentration and gentle affirmations", () => {
  const cards = [
    card(1, {
      time_limit_minutes: 5,
      attemptHistory: [doneAttempt(60, { timeSpentSeconds: 120 }), doneAttempt(95, { timeSpentSeconds: 100 })],
      bestAttempt: { completed: true, percentage: 95 },
      totalAttempts: 2,
    }),
    card(2, {
      time_limit_minutes: 5,
      attemptHistory: [doneAttempt(90, { timeSpentSeconds: 150 })],
      bestAttempt: { completed: true, percentage: 90 },
      totalAttempts: 1,
    }),
  ];

  const insights = buildArenaInsights(cards);
  assert.equal(insights.hasActivity, true);
  assert.equal(insights.retries, 1);
  assert.equal(insights.retriedCards, 1);
  assert.equal(insights.accuracy, 93);
  assert.ok(insights.consistency !== null && insights.consistency > 50);
  assert.ok(insights.concentration !== null && insights.concentration >= 80);
  assert.ok(insights.iq >= 100 && insights.iq <= 150);
  assert.ok(insights.affirmations.length > 0);
});

test("a student with no practice gets an invitation, not invented numbers", () => {
  const insights = buildArenaInsights([card(1), card(2)]);
  assert.equal(insights.hasActivity, false);
  assert.equal(insights.retries, 0);
  assert.equal(insights.iq, 0);
  assert.equal(insights.consistency, null);
  assert.equal(insights.concentration, null);
});
