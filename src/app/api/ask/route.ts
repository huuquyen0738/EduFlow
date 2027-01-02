import { asString, jsonError, jsonOk, readJsonBody } from "@/lib/api";
import { parseAskHistory, parseAskMode, runGlobalAsk } from "@/lib/qa-ai";
import { requireProfile } from "@/lib/route-helpers";
import { normalizeTeacherChoice } from "@/lib/teacher-address";

export const dynamic = "force-dynamic";

/** Phòng Hỏi đáp AI: hỏi tự do mọi chủ đề, hỏi trên toàn bộ thư viện hoặc một tài liệu cụ thể. */
export async function POST(req: Request) {
  const guard = await requireProfile();
  if (!guard.ok) return guard.response;
  const { user, db } = guard;

  const body = await readJsonBody<Record<string, unknown>>(req);
  const question = asString(body?.question, 600);
  if (question.length < 3) {
    return jsonError(422, "VALIDATION", "Em hãy nhập câu hỏi dài hơn một chút (ít nhất 3 ký tự) nhé.");
  }

  const mode = parseAskMode(body?.mode, "tutor");
  const scope = asString(body?.scope, 140) || (mode === "grounded" ? "all" : "free");
  const history = parseAskHistory(body?.history);
  const teacher = normalizeTeacherChoice(body?.teacher);

  const result = await runGlobalAsk({
    db,
    user,
    question,
    mode,
    scope,
    history,
    teacher,
  });

  if (!result.ok) {
    return jsonError(result.status, result.code, result.message);
  }
  return jsonOk(result.data);
}
