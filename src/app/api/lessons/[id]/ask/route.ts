import { asString, jsonError, jsonOk, readJsonBody } from "@/lib/api";
import {
  describeLearnerContext,
  parseAskHistory,
  parseAskMode,
  runLessonAsk,
} from "@/lib/qa-ai";
import { findOwnedLesson, requireProfile } from "@/lib/route-helpers";
import { normalizeTeacherChoice } from "@/lib/teacher-address";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Hỏi giáo viên trong bài học: hỗ trợ cả Bám sát tài liệu (`grounded`) và Gia sư AI mở rộng (`tutor`). */
export async function POST(req: Request, { params }: Ctx) {
  const guard = await requireProfile();
  if (!guard.ok) return guard.response;
  const { id } = await params;
  const { user, db } = guard;
  const owned = findOwnedLesson(db, user.id, id);
  if (!owned) return jsonError(404, "NOT_FOUND", "Không tìm thấy bài học này.");

  const body = await readJsonBody<Record<string, unknown>>(req);
  const question = asString(body?.question, 500);
  if (question.length < 3) {
    return jsonError(422, "VALIDATION", "Em hãy nhập câu hỏi dài hơn một chút (ít nhất 3 ký tự) nhé.");
  }

  const teacher = normalizeTeacherChoice(body?.teacher);
  const mode = parseAskMode(body?.mode, "grounded");
  const history = parseAskHistory(body?.history);
  const chunks = db.chunks.filter((c) => c.documentId === owned.doc.id);

  const response = await runLessonAsk({
    lesson: owned.lesson,
    doc: owned.doc,
    chunks,
    question,
    mode,
    history,
    teacher,
    learnerContext: describeLearnerContext(user),
  });
  return jsonOk(response);
}
