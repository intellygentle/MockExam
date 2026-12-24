# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

JSS3 and SS3 secondary-school students preparing for exams, including Basic Education exams and WAEC, NECO, and similar examinations. Students use the product on both phones and desktop browsers. Teachers and school admins are a secondary audience who manage subjects, drills, study materials, and notes.

## Product Purpose

Scholars Arena helps students prepare for exams through mock questions, instant feedback, badges, progress tracking, and structured subject notes with active recall and scheduled review. Success means students can practise consistently, understand what they got wrong, and retain what they study.

## Positioning

Exam practice, subject notes, typed recall, and retention tracking live in one learning platform for JSS3 and SS3 students, with no separate student account required: students reuse the same nickname and school identity across devices.

## Operating Context

Students practise on phones and computers, read short subject notes, hide the notes to type answers from memory, compare against model answers, and return for scheduled checks or focused practice. Owner/teachers use the admin area to publish subjects, drills, study materials, and notes.

## Capabilities and Constraints

- Existing JSS3 and SS3 subjects, levels, question banks, drills, practice sessions, leaderboard, and badge system must be preserved.
- Subject Notes & Recall includes ordered lesson content, written-answer and ordered-list questions, server-checked answers, daily review, focused practice modes, saved sessions, and retention progress.
- Student identity uses an existing nickname/school convention rather than a new account-authentication system; students must use the same pair on each device.
- The admin content studio manages notes, recall questions, subjects, drills, and study materials.
- Technical stack: Next.js, React, TypeScript, Tailwind CSS, and Supabase.
- All existing product areas named as important must be respected by future design work.

## Brand Commitments

- Existing product name: Scholars Arena.
- Preserve the existing badge/achievement system and the established incumbent visual implementation unless a deliberate redesign is chosen.

## Evidence on Hand

- Existing application routes and components under `src/app` and `src/components`.
- Product and learning rules in `README.md`, `SUBJECT_RECALL.md`, `RECALL_TOPIC_WORKFLOW.md`, and `AGENTS.md`.
- No formal testimonials, benchmarks, or user-research artifacts are confirmed in the repository; do not fabricate them.

## Product Principles

1. Serve JSS3 and SS3 students as equally important primary users.
2. Make studying work well on both phones and desktop browsers.
3. Keep exam practice, subject notes, active recall, and retention progress connected.
4. Respect students' existing nickname/school identity and saved progress.
5. Protect the admin content workflow and existing learning content.
