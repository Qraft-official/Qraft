import { clip } from "@/lib/api-auth";
import { getOfficialProblemExplanation } from "@/lib/official-problem-grading";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Reveal an official explanation only after an explicit client request.
 * This endpoint deliberately has no database access and records no result,
 * so revealing an explanation can never create a correct attempt or ranking entry.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "不正なリクエストです" }, { status: 400 });
  }

  const problemId = clip(body.problemId, 80);
  if (!problemId) {
    return NextResponse.json({ error: "問題が指定されていません" }, { status: 400 });
  }

  const explanation = getOfficialProblemExplanation(problemId);
  if (!explanation) {
    return NextResponse.json({ error: "問題が見つかりません" }, { status: 404 });
  }

  return NextResponse.json({ explanation });
}
