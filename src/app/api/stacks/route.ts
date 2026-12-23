import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSetItemCount, loadStudentSetProgress } from "@/lib/server/drill-progress";

/**
 * GET /api/stacks?student_name=Jane
 *
 * Returns all lesson stacks with their drill sets + student progress.
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const studentName = (url.searchParams.get("student_name") || "").trim();

    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch all stacks
    const { data: stacks, error: stacksError } = await supabase
      .from("lesson_stacks")
      .select("*")
      .order("created_at", { ascending: true });

    if (stacksError) throw stacksError;

    const subjectNameById = new Map<number, string>();
    const { data: subjects } = await supabase.from("subjects").select("id, name");
    for (const subject of subjects || []) subjectNameById.set(subject.id, subject.name);

    // Fetch all stack items with drill set details
    const result = await Promise.all(
      (stacks || []).map(async (stack: any) => {
        const { data: items } = await supabase
          .from("lesson_stack_items")
          .select("drill_set_id, sort_order")
          .eq("stack_id", stack.id)
          .order("sort_order", { ascending: true });

        const drillSetIds = (items || []).map((i: any) => i.drill_set_id);

        if (drillSetIds.length === 0) {
          return { ...stack, drillSets: [] };
        }

        const { data: sets } = await supabase
          .from("drill_sets")
          .select("*")
          .in("id", drillSetIds);

        // Preserve the stack's sort_order (e.g. Level 1 → Level 5) when
        // returning the drill sets, rather than relying on database row order.
        const setById = new Map((sets || []).map((s: any) => [s.id, s]));
        const orderedSets = drillSetIds
          .map((id: any) => setById.get(id))
          .filter(Boolean);

        // Enrich drill sets with subject name, item count and student progress
        const enrichedSets = await Promise.all(
          orderedSets.map(async (set: any) => {
            const subjectName = set.subject_id ? subjectNameById.get(set.subject_id) || "General" : "General";
            const cardType = set.card_type || "quiz";
            const questionCount = getSetItemCount(set, cardType);
            const progress = await loadStudentSetProgress(supabase, set, studentName);

            return {
              ...set,
              question_count: questionCount,
              subjectName,
              mastered: progress.mastered,
              totalAttempts: progress.totalAttempts,
              completedAttempts: progress.completedAttempts,
              attemptHistory: progress.attemptHistory,
              bestAttempt: progress.bestAttempt,
              spellingProgress: progress.spellingProgress,
              wordVaultProgress: progress.wordVaultProgress,
            };
          })
        );

        return {
          ...stack,
          drillSets: enrichedSets,
        };
      })
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Stacks API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load stacks" },
      { status: 500 }
    );
  }
}
