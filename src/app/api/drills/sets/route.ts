import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSetItemCount, loadStudentSetProgress } from "@/lib/server/drill-progress";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const studentName = (url.searchParams.get("student_name") || "").trim();

    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch all drill sets
    const { data: sets, error: setsError } = await supabase
      .from("drill_sets")
      .select("*")
      .order("created_at", { ascending: false });

    if (setsError) throw setsError;

    // Cache subject names so we don't query the same subject for every set.
    const subjectNameById = new Map<number, string>();
    const { data: subjects } = await supabase.from("subjects").select("id, name");
    for (const subject of subjects || []) subjectNameById.set(subject.id, subject.name);

    const result = await Promise.all(
      (sets || []).map(async (set: any) => {
        const subjectName = set.subject_id ? subjectNameById.get(set.subject_id) || "General" : "General";
        const cardType = set.card_type || "quiz";
        const questionCount = getSetItemCount(set, cardType);
        const progress = await loadStudentSetProgress(supabase, set, studentName);

        return {
          ...set,
          question_count: questionCount,
          subjectName,
          mastered: progress.mastered,
          attemptHistory: progress.attemptHistory,
          bestAttempt: progress.bestAttempt,
          totalAttempts: progress.totalAttempts,
          completedAttempts: progress.completedAttempts,
          spellingProgress: progress.spellingProgress,
          wordVaultProgress: progress.wordVaultProgress,
        };
      })
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Drill sets API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load drill sets" },
      { status: 500 }
    );
  }
}
