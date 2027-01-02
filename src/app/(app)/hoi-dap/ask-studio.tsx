"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  Check,
  Compass,
  Copy,
  FileText,
  GraduationCap,
  Layers,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageCircleQuestion,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  TriangleAlert,
  Volume2,
} from "lucide-react";
import { SpotlightCard } from "@/components/motion";
import { PageLoading, PageMessage } from "@/components/page-states";
import { Teacher, teacherRole, useTeacherVariant, type TeacherVariant } from "@/components/teacher";
import { useToast } from "@/components/toast";
import { useAsyncData } from "@/components/use-api";
import {
  apiGet,
  apiSend,
  errorMessage,
  getEffectiveVoiceRate,
  getPreferredRate,
  getPreferredVoiceStyle,
  openUploadDialog,
  setPreferredVoice,
} from "@/lib/client";
import { docHref } from "@/lib/paths";
import { resolveSpeech } from "@/lib/tts-url";
import type { AskMode, AskResponse, DocumentSummaryDTO, UserPublic } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StudioMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: AskMode;
  source?: "ai" | "local";
  grounded?: boolean;
  refused?: boolean;
  pages?: number[];
  documentId?: string;
  documentTitle?: string;
}

interface PromptStarter {
  category: string;
  icon: typeof Lightbulb;
  tone: string;
  prompt: string;
}

export function AskStudioLoader() {
  const loadData = useCallback(async () => {
    const [profileRes, docsRes] = await Promise.all([
      apiGet<{ user: UserPublic }>("/api/profile"),
      apiGet<{ documents: DocumentSummaryDTO[] }>("/api/documents"),
    ]);
    return {
      user: profileRes.user,
      documents: docsRes.documents,
    };
  }, []);

  const { data, error, retry } = useAsyncData("ask-studio", loadData);

  if (error) {
    return (
      <PageMessage
        title="Chưa mở được Phòng Hỏi đáp AI"
        message={error.message}
        onRetry={retry}
        backHref="/thu-vien"
        backLabel="Về thư viện"
      />
    );
  }

  if (!data) {
    return <PageLoading label="Đang mở Phòng Hỏi đáp AI…" />;
  }

  return <AskStudio user={data.user} documents={data.documents} />;
}

function AskStudio({
  user,
  documents,
}: {
  user: UserPublic;
  documents: DocumentSummaryDTO[];
}) {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const teacherVariant = useTeacherVariant();
  const teacher = teacherRole(teacherVariant);

  const readyDocs = useMemo(
    () => documents.filter((d) => d.status === "ready"),
    [documents],
  );

  const initialDocParam = searchParams.get("doc") ?? "";
  const initialModeParam = searchParams.get("mode");
  const initialQuestionParam = searchParams.get("q") ?? "";

  const resolvedInitialScope = useMemo(() => {
    if (initialDocParam && readyDocs.some((d) => d.id === initialDocParam)) {
      return initialDocParam;
    }
    if (initialModeParam === "grounded") {
      return readyDocs.length > 0 ? "all" : "free";
    }
    return readyDocs.length > 0 ? "all" : "free";
  }, [initialDocParam, initialModeParam, readyDocs]);

  const resolvedInitialMode: AskMode =
    initialModeParam === "grounded" && resolvedInitialScope !== "free"
      ? "grounded"
      : "tutor";

  const [mode, setMode] = useState<AskMode>(resolvedInitialMode);
  const [scope, setScope] = useState<string>(resolvedInitialScope);
  const [messages, setMessages] = useState<StudioMessage[]>([]);
  const [input, setInput] = useState(() =>
    initialQuestionParam.replace(/\s+/g, " ").trim().slice(0, 600),
  );
  const [asking, setAsking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);

  const threadRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const counterRef = useRef(0);
  const audioRef = useRef<{
    el: HTMLAudioElement | null;
    revoke: (() => void) | null;
    cancelled: boolean;
  }>({
    el: null,
    revoke: null,
    cancelled: false,
  });

  const selectedDoc = useMemo(
    () => (scope !== "free" && scope !== "all" ? readyDocs.find((d) => d.id === scope) ?? null : null),
    [readyDocs, scope],
  );

  const nextId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}_${counterRef.current}`;
  };

  const stopAudio = useCallback(() => {
    audioRef.current.cancelled = true;
    if (audioRef.current.el) {
      audioRef.current.el.pause();
      audioRef.current.el.src = "";
      audioRef.current.el = null;
    }
    if (audioRef.current.revoke) {
      audioRef.current.revoke();
      audioRef.current.revoke = null;
    }
    setSpeakingId(null);
    setLoadingAudioId(null);
  }, []);

  useEffect(() => () => stopAudio(), [stopAudio]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, asking]);

  const handleSelectMode = (nextMode: AskMode) => {
    setMode(nextMode);
    if (nextMode === "grounded" && scope === "free") {
      if (readyDocs.length > 0) {
        setScope("all");
      } else {
        toast("Thư viện chưa có tài liệu sẵn sàng — em tải tài liệu lên hoặc dùng Gia sư AI mở rộng nhé.", "info");
        setMode("tutor");
      }
    }
  };

  const handleSelectScope = (nextScope: string) => {
    setScope(nextScope);
    if (nextScope === "free" && mode === "grounded") {
      setMode("tutor");
    }
  };

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const q = rawQuestion.replace(/\s+/g, " ").trim();
      if (q.length < 3 || asking) return;

      const history = messages
        .slice(-6)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [
        ...prev,
        { id: nextId("u"), role: "user", text: q },
      ]);
      setInput("");
      setAsking(true);

      try {
        const res = await apiSend<AskResponse>("/api/ask", "POST", {
          question: q,
          mode,
          scope,
          history,
          teacher: teacherVariant,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("a"),
            role: "assistant",
            text: res.answer,
            mode: res.mode ?? mode,
            source: res.source,
            grounded: res.grounded,
            refused: res.refused,
            pages: res.pages,
            documentId: res.documentId,
            documentTitle: res.documentTitle,
          },
        ]);
      } catch (err) {
        const msg = errorMessage(err);
        toast(msg, "error");
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("a"),
            role: "assistant",
            text: `${teacher.role} chưa xử lý được câu hỏi này: ${msg} Em thử bấm gửi lại giúp ${teacher.roleLower} nhé.`,
            mode,
            source: "local",
            grounded: false,
            pages: [],
          },
        ]);
      } finally {
        setAsking(false);
      }
    },
    [asking, messages, mode, scope, teacher.role, teacher.roleLower, teacherVariant, toast],
  );

  async function handleCopy(msg: StudioMessage) {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === msg.id ? null : curr));
      }, 1800);
    } catch {
      toast("Không sao chép được vào bộ nhớ tạm.", "info");
    }
  }

  async function handleSpeak(msg: StudioMessage) {
    if (speakingId === msg.id || loadingAudioId === msg.id) {
      stopAudio();
      return;
    }
    stopAudio();
    audioRef.current.cancelled = false;
    setLoadingAudioId(msg.id);

    try {
      const style = getPreferredVoiceStyle();
      const rate = getPreferredRate();
      const resolved = await resolveSpeech(msg.text, teacherVariant, "vi", { style, rate });
      if (audioRef.current.cancelled) {
        resolved.revoke();
        return;
      }
      audioRef.current.revoke = resolved.revoke;
      if (resolved.fallbackReason) toast(resolved.fallbackReason, "info");
      setLoadingAudioId(null);
      setSpeakingId(msg.id);

      const playbackRate = resolved.bakedRate ? 1 : getEffectiveVoiceRate(rate, style);
      for (const url of resolved.urls) {
        if (audioRef.current.cancelled) break;
        await new Promise<void>((resolve, reject) => {
          const el = new Audio(url);
          el.playbackRate = playbackRate;
          audioRef.current.el = el;
          el.onended = () => resolve();
          el.onerror = () => reject(new Error("Lỗi phát âm thanh"));
          el.play().catch(reject);
        });
      }
    } catch {
      if (!audioRef.current.cancelled) {
        toast("Tạm thời chưa phát được giọng đọc cho câu trả lời này.", "info");
      }
    } finally {
      if (!audioRef.current.cancelled) stopAudio();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion(input);
    }
  }

  const starters: PromptStarter[] = useMemo(() => {
    if (selectedDoc) {
      return [
        {
          category: "Nắm trọn cốt lõi",
          icon: Layers,
          tone: "tile-vibrant tile-violet",
          prompt: `Tóm tắt những luận điểm quan trọng nhất trong tài liệu "${selectedDoc.title}" theo từng ý rõ ràng.`,
        },
        {
          category: "Giải thích dễ hiểu",
          icon: Lightbulb,
          tone: "tile-vibrant tile-teal",
          prompt:
            mode === "tutor"
              ? `Giải thích khái niệm khó nhất trong "${selectedDoc.title}" và cho em ví dụ đời sống dễ hình dung.`
              : `Những thuật ngữ hoặc định nghĩa quan trọng nào được nêu trong "${selectedDoc.title}"?`,
        },
        {
          category: "So sánh & phân tích",
          icon: Compass,
          tone: "tile-vibrant tile-amber",
          prompt: `Phân tích mối liên hệ giữa các phần chính trong tài liệu "${selectedDoc.title}".`,
        },
        {
          category: "Luyện câu hỏi phản xạ",
          icon: ListChecks,
          tone: "tile-vibrant tile-rose",
          prompt:
            mode === "tutor"
              ? `Đặt cho em 3 câu hỏi tự kiểm tra ngắn kèm đáp án chi tiết dựa trên tài liệu "${selectedDoc.title}".`
              : `Những con số, mốc hoặc kết luận đáng chú ý nhất trong "${selectedDoc.title}" là gì?`,
        },
      ];
    }

    if (scope === "all" && readyDocs.length > 0) {
      const sampleDoc = readyDocs[0];
      return [
        {
          category: "Tổng quan thư viện",
          icon: Layers,
          tone: "tile-vibrant tile-violet",
          prompt: `Tóm tắt nội dung cốt lõi của tài liệu "${sampleDoc.title}" giúp em ôn nhanh trước khi vào bài.`,
        },
        {
          category: "Giải thích bản chất",
          icon: Lightbulb,
          tone: "tile-vibrant tile-teal",
          prompt:
            mode === "tutor"
              ? `Giải thích sâu ý trọng tâm nhất trong "${sampleDoc.title}" và lấy ví dụ thực tế gần gũi.`
              : `Khái niệm nền tảng được định nghĩa như thế nào trong "${sampleDoc.title}"?`,
        },
        {
          category: "Phương pháp ghi nhớ",
          icon: BrainCircuit,
          tone: "tile-vibrant tile-amber",
          prompt:
            mode === "tutor"
              ? "Hướng dẫn em cách chia nhỏ kiến thức dài và ôn tập theo chu kỳ 1 - 3 - 7 ngày hiệu quả nhất."
              : `Những điểm chính cần lưu ý nhất trong "${sampleDoc.title}" nằm ở trang nào?`,
        },
        {
          category: "Tự kiểm tra nhanh",
          icon: ListChecks,
          tone: "tile-vibrant tile-rose",
          prompt:
            mode === "tutor"
              ? `Tạo giúp em 3 câu hỏi ôn tập phản xạ kèm lời giải ngắn từ tài liệu "${sampleDoc.title}".`
              : `Kết luận hoặc ý tổng kết quan trọng của "${sampleDoc.title}" là gì?`,
        },
      ];
    }

    const fieldHint = user.major ? `chuyên ngành ${user.major}` : `chương trình ${user.grade}`;
    return [
      {
        category: "Giải thích khái niệm",
        icon: Lightbulb,
        tone: "tile-vibrant tile-violet",
        prompt: `Giải thích một phương pháp học chủ động phù hợp với ${fieldHint} kèm ví dụ áp dụng ngay.`,
      },
      {
        category: "Hệ thống hoá bài học",
        icon: Layers,
        tone: "tile-vibrant tile-teal",
        prompt: "Hướng dẫn em cách tóm tắt một chương sách dài 30 trang thành lộ trình 5 ý cốt lõi dễ thuộc.",
      },
      {
        category: "Chiến lược nhớ lâu",
        icon: BrainCircuit,
        tone: "tile-vibrant tile-amber",
        prompt: "Vì sao ôn tập ngắt quãng 1 - 3 - 7 ngày giúp chống quên hiệu quả hơn đọc lại nhiều lần?",
      },
      {
        category: "Luyện tập tư duy",
        icon: ListChecks,
        tone: "tile-vibrant tile-rose",
        prompt: "Cách tự đặt câu hỏi phản biện khi đọc tài liệu mới để hiểu sâu bản chất thay vì học thuộc lòng?",
      },
    ];
  }, [mode, readyDocs, scope, selectedDoc, user.grade, user.major]);

  const scopeBadgeLabel = selectedDoc
    ? selectedDoc.title
    : scope === "all"
      ? `Toàn bộ thư viện (${readyDocs.length} tài liệu)`
      : "Hỏi tự do mọi chủ đề";

  return (
    <div className="space-y-6">
      {/* Tiêu đề kiến trúc trang Hỏi đáp AI */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-eyebrow">
            <BrainCircuit className="size-3.5" aria-hidden />
            Phòng Hỏi đáp AI kép
          </span>
          <h1 className="mt-2.5 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[2rem]">
            Đối thoại học thuật cùng{" "}
            <span className="italic hero-gradient-text">{teacher.title}</span>
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-2">
            Kết hợp <strong>Gia sư AI mở rộng</strong> (giải thích sâu, ví dụ thực tế, luyện tập) và{" "}
            <strong>Tra cứu bám tài liệu</strong> (đối chiếu chuẩn xác từng trang sách của em).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openUploadDialog}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface/85 px-4 text-xs font-semibold text-ink-2 transition hover:border-brand/40 hover:text-brand"
          >
            <Plus className="size-3.5" aria-hidden />
            Tải thêm tài liệu
          </button>
          {messages.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setMessages([]);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface/85 px-4 text-xs font-semibold text-ink-2 transition hover:border-brand/40 hover:text-brand"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Cuộc hội thoại mới
            </button>
          ) : null}
        </div>
      </div>

      {/* Bố cục Studio 2 cột: Cột trái Cấu hình & Giáo viên · Cột phải Luồng hội thoại */}
      <div className="grid items-start gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
        {/* ───────── Cột trái: Bảng điều khiển bài bản ───────── */}
        <aside className="space-y-4 lg:sticky lg:top-22">
          {/* Thẻ Giáo viên trực tuyến */}
          <SpotlightCard className="overflow-hidden rounded-[26px] p-4">
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-20 w-16 shrink-0 items-end justify-center overflow-hidden rounded-2xl border border-brand/20 bg-gradient-to-b from-brand-soft to-surface-2 pt-1.5">
                <Teacher
                  variant={teacherVariant}
                  speaking={speakingId !== null}
                  gesture={asking ? "think" : speakingId !== null ? "open" : "wave"}
                  className="h-[74px] w-auto"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand">
                  <span className="live-dot" aria-hidden />
                  Gia sư đồng hành
                </span>
                <p className="mt-0.5 font-serif text-lg font-semibold text-ink">{teacher.title}</p>
                <p className="text-xs text-muted">
                  {teacherVariant === "co"
                    ? "Giọng giảng truyền cảm · Oanh / Neural"
                    : "Giọng giảng trầm ấm · Minh Sơn / Adam"}
                </p>
              </div>
            </div>

            <div
              className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-line bg-surface-2/80 p-1"
              role="group"
              aria-label="Chọn giáo viên phản hồi"
            >
              {(["thay", "co"] as TeacherVariant[]).map((v) => {
                const active = teacherVariant === v;
                const label = v === "thay" ? "Thầy Minh" : "Cô My";
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setPreferredVoice(v);
                    }}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition",
                      active
                        ? "bg-surface text-brand shadow-sm ring-1 ring-brand/25"
                        : "text-muted hover:text-ink-2",
                    )}
                  >
                    <GraduationCap className="size-3.5" aria-hidden />
                    {label}
                  </button>
                );
              })}
            </div>
          </SpotlightCard>

          {/* Chế độ AI */}
          <div className="glass-card rounded-[26px] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              1. Chế độ phản hồi
            </p>
            <div className="mt-2.5 space-y-2">
              <button
                type="button"
                onClick={() => handleSelectMode("tutor")}
                aria-pressed={mode === "tutor"}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition",
                  mode === "tutor"
                    ? "border-brand/45 bg-brand-soft/80 shadow-sm"
                    : "border-line bg-surface/75 hover:border-brand/30",
                )}
              >
                <span className="tile-vibrant tile-violet mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl">
                  <Sparkles className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-ink">Gia sư AI mở rộng</span>
                    {mode === "tutor" ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-ink">
                        Đang bật
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-2">
                    Giải thích sâu bản chất, lấy ví dụ đời sống, tạo câu hỏi luyện tập và hỗ trợ hỏi tự do.
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectMode("grounded")}
                aria-pressed={mode === "grounded"}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition",
                  mode === "grounded"
                    ? "border-brand/45 bg-brand-soft/80 shadow-sm"
                    : "border-line bg-surface/75 hover:border-brand/30",
                )}
              >
                <span className="tile-vibrant tile-teal mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl">
                  <BookOpenCheck className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-ink">Tra cứu bám tài liệu</span>
                    {mode === "grounded" ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-ink">
                        Đang bật
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-2">
                    Chỉ trích thông tin xác thực có trong tài liệu đã tải lên, kèm số trang kiểm chứng.
                  </span>
                </span>
              </button>
            </div>

            {/* Phạm vi kiến thức */}
            <div className="mt-4 border-t border-line pt-4">
              <label
                htmlFor="ask-scope-select"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-muted"
              >
                2. Phạm vi kiến thức
              </label>
              <select
                id="ask-scope-select"
                value={scope}
                onChange={(e) => handleSelectScope(e.target.value)}
                className="mt-2 h-11 w-full rounded-2xl border border-line bg-surface px-3 text-xs font-semibold text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
              >
                <option value="free">Hỏi tự do mọi chủ đề học tập</option>
                {readyDocs.length > 0 ? (
                  <option value="all">
                    Toàn bộ thư viện ({readyDocs.length} tài liệu sẵn sàng)
                  </option>
                ) : null}
                {readyDocs.length > 0 ? (
                  <optgroup label="Chọn một tài liệu cụ thể">
                    {readyDocs.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.title} ({doc.pageCount} trang)
                      </option>
                    ))}
                  </optgroup>
                ) : null}
              </select>

              {selectedDoc ? (
                <Link
                  href={docHref(selectedDoc.id)}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  <FileText className="size-3.5" aria-hidden />
                  Mở lộ trình bài giảng tài liệu này
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              ) : (
                <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                  {scope === "all"
                    ? `${teacher.role} tự tìm tài liệu khớp nhất trong thư viện của em để dẫn nguồn trang.`
                    : `${teacher.role} giải đáp tự do mọi câu hỏi môn học, phương pháp tự học và ôn thi.`}
                </p>
              )}
            </div>
          </div>
        </aside>

        {/* ───────── Cột phải: Khung hội thoại chính ───────── */}
        <section className="glass-card flex min-h-[600px] flex-col overflow-hidden rounded-[28px]">
          {/* Thanh trạng thái phiên hỏi đáp */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2/65 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                  mode === "tutor"
                    ? "bg-primary text-primary-ink"
                    : "bg-brand-soft text-brand",
                )}
              >
                {mode === "tutor" ? (
                  <>
                    <Sparkles className="size-3" aria-hidden />
                    Gia sư AI mở rộng
                  </>
                ) : (
                  <>
                    <BookOpenCheck className="size-3" aria-hidden />
                    Tra cứu bám tài liệu
                  </>
                )}
              </span>
              <span className="max-w-[260px] truncate rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-semibold text-ink-2 sm:max-w-[360px]">
                {scopeBadgeLabel}
              </span>
            </div>
            <span className="text-[11px] font-medium text-muted">
              {messages.length > 0
                ? `${Math.ceil(messages.length / 2)} lượt trao đổi`
                : "Sẵn sàng giải đáp"}
            </span>
          </div>

          {/* Nội dung hội thoại */}
          <div
            ref={threadRef}
            className="thin-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
          >
            {messages.length === 0 ? (
              <div className="mx-auto flex max-w-2xl flex-col items-center py-4 text-center">
                <span className="tile-vibrant tile-violet flex size-14 items-center justify-center rounded-2xl shadow-md">
                  <MessageCircleQuestion className="size-7" aria-hidden />
                </span>
                <h2 className="mt-4 font-serif text-xl font-semibold text-ink sm:text-2xl">
                  Chào {user.name.split(/\s+/).pop() || "em"}, hôm nay em muốn tìm hiểu điều gì?
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-2">
                  Chọn một gợi ý bên dưới hoặc đặt câu hỏi bất kỳ — {teacher.title} sẽ phân tích
                  mạch lạc và có thể đọc to câu trả lời bằng giọng giảng tự nhiên cho em nghe.
                </p>

                <div className="mt-6 grid w-full gap-3 text-left sm:grid-cols-2">
                  {starters.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() => void sendQuestion(item.prompt)}
                      className="group flex flex-col justify-between rounded-2xl border border-line bg-surface/85 p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-ink">
                          <span
                            className={cn(
                              "flex size-7 items-center justify-center rounded-lg",
                              item.tone,
                            )}
                          >
                            <item.icon className="size-3.5" aria-hidden />
                          </span>
                          {item.category}
                        </span>
                        <ArrowUpRight
                          className="size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                          aria-hidden
                        />
                      </div>
                      <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-ink-2">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm font-medium leading-relaxed text-primary-ink shadow-sm sm:max-w-[78%]">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-start gap-3">
                    <span className="tile-vibrant tile-violet mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl">
                      <Sparkles className="size-4.5" aria-hidden />
                    </span>

                    <div className="min-w-0 max-w-[92%] flex-1 sm:max-w-[86%]">
                      <div
                        className={cn(
                          "rounded-2xl rounded-tl-md border p-4",
                          m.mode === "grounded" && m.grounded === false
                            ? "border-accent/40 bg-accent-soft/65"
                            : "border-line bg-surface-2/85",
                        )}
                      >
                        {/* Nhãn nguồn & chế độ */}
                        <div className="mb-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-ink">{teacher.title}</span>
                          <span className="text-muted" aria-hidden>
                            ·
                          </span>
                          {m.mode === "tutor" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-bold text-brand">
                              <Sparkles className="size-3" aria-hidden />
                              Gia sư AI mở rộng
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-bold text-brand">
                              <BookOpenCheck className="size-3" aria-hidden />
                              Bám sát tài liệu
                            </span>
                          )}
                          {m.mode === "grounded" && m.grounded === false ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-bold text-accent-ink">
                              <TriangleAlert className="size-3" aria-hidden />
                              {m.refused ? "Ngoài phạm vi tài liệu" : "Đối chiếu mở rộng"}
                            </span>
                          ) : null}
                        </div>

                        <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink">
                          {m.text}
                        </p>

                        {/* Trích dẫn tài liệu & trang nguồn */}
                        {(m.documentTitle || (m.pages && m.pages.length > 0)) ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/80 pt-2.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                              <BookOpen className="size-3.5 text-brand" aria-hidden />
                              Nguồn tham chiếu:
                            </span>
                            {m.documentId && m.documentTitle ? (
                              <Link
                                href={docHref(m.documentId)}
                                className="inline-flex max-w-[260px] items-center gap-1 truncate rounded-full border border-brand/25 bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand transition hover:bg-brand-soft"
                              >
                                <span className="truncate">{m.documentTitle}</span>
                                <ArrowUpRight className="size-3 shrink-0" aria-hidden />
                              </Link>
                            ) : null}
                            {m.pages && m.pages.length > 0 ? (
                              <span className="inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-2">
                                Trang {m.pages.join(", ")}
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Thanh thao tác câu trả lời: Nghe đọc & Sao chép */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleSpeak(m)}
                            className={cn(
                              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition",
                              speakingId === m.id
                                ? "border-brand bg-brand-soft text-brand"
                                : "border-line bg-surface text-ink-2 hover:border-brand/40 hover:text-brand",
                            )}
                          >
                            {loadingAudioId === m.id ? (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden />
                            ) : speakingId === m.id ? (
                              <Square className="size-3 fill-current" aria-hidden />
                            ) : (
                              <Volume2 className="size-3.5" aria-hidden />
                            )}
                            {speakingId === m.id
                              ? "Dừng đọc"
                              : `Nghe ${teacher.roleLower} đọc`}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopy(m)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-brand/40 hover:text-brand"
                          >
                            {copiedId === m.id ? (
                              <>
                                <Check className="size-3.5 text-success" aria-hidden />
                                Đã chép
                              </>
                            ) : (
                              <>
                                <Copy className="size-3.5" aria-hidden />
                                Sao chép
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ),
              )
            )}

            {asking ? (
              <div className="flex items-start gap-3">
                <span className="tile-vibrant tile-violet mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl">
                  <Sparkles className="size-4.5" aria-hidden />
                </span>
                <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2">
                  <Loader2 className="size-4 animate-spin text-brand" aria-hidden />
                  {mode === "tutor"
                    ? `${teacher.title} đang suy nghĩ và biên soạn câu trả lời cho em…`
                    : `${teacher.title} đang đối chiếu từng trang tài liệu…`}
                </div>
              </div>
            ) : null}
          </div>

          {/* Gợi ý nhanh khi đã có hội thoại */}
          {messages.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-line/70 bg-surface/60 px-4 py-2.5 sm:px-6">
              <span className="text-[11px] font-semibold text-muted">Hỏi tiếp:</span>
              {starters.slice(0, 2).map((s) => (
                <button
                  key={s.category}
                  type="button"
                  disabled={asking}
                  onClick={() => void sendQuestion(s.prompt)}
                  className="max-w-[260px] truncate rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-2 transition hover:border-brand/40 hover:text-brand disabled:opacity-50"
                >
                  {s.category}: {s.prompt}
                </button>
              ))}
            </div>
          ) : null}

          {/* Khung nhập câu hỏi */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-line bg-surface/90 p-3.5 sm:px-6 sm:py-4"
          >
            <div className="flex items-end gap-2.5 rounded-2xl border border-line bg-surface-2/85 p-2 pl-4 transition focus-within:border-brand focus-within:bg-surface focus-within:ring-4 focus-within:ring-brand/10">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 600))}
                onKeyDown={handleKeyDown}
                rows={2}
                maxLength={600}
                disabled={asking}
                placeholder={
                  mode === "tutor"
                    ? `Đặt câu hỏi cho ${teacher.title} (Enter để gửi, Shift + Enter để xuống dòng)…`
                    : `Nhập câu hỏi cần tra cứu trong tài liệu cho ${teacher.title}…`
                }
                aria-label={`Nhập câu hỏi gửi ${teacher.title}`}
                className="max-h-32 min-h-[44px] min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-ink outline-none placeholder:text-muted disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={asking || input.trim().length < 3}
                className="btn-vibrant inline-flex size-11 shrink-0 items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Gửi câu hỏi"
              >
                {asking ? (
                  <Loader2 className="relative z-10 size-4.5 animate-spin" aria-hidden />
                ) : (
                  <Send className="relative z-10 size-4.5" aria-hidden />
                )}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted">
              <span>
                {mode === "tutor"
                  ? "Chế độ Gia sư AI: kết hợp tài liệu trong thư viện với kiến thức mở rộng & ví dụ thực tế."
                  : "Chế độ Bám tài liệu: chỉ dùng dữ liệu từ tài liệu của em kèm trích dẫn số trang."}
              </span>
              <span className="tabular-nums">{input.length}/600</span>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
