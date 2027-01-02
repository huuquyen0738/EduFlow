"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  AudioLines,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  FolderOpen,
  GraduationCap,
  Library,
  Loader2,
  MessageCircleQuestion,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { Modal } from "@/components/modal";
import { AnimatedNumber, SpotlightCard } from "@/components/motion";
import { teacherRole, useTeacherVariant } from "@/components/teacher";
import { useToast } from "@/components/toast";
import { apiGet, apiSend, errorMessage, openUploadDialog, requestDueRefresh } from "@/lib/client";
import type { DocumentSummaryDTO, TodayReviewsDTO } from "@/lib/types";
import { cn, getGreeting, pct } from "@/lib/utils";
import { DocumentCard } from "./document-card";

type FilterKey = "all" | "ready" | "processing" | "error";
type SortKey = "recent" | "progress" | "title";

export function LibraryView({
  initialDocs,
  userName,
  justOnboarded,
}: {
  initialDocs: DocumentSummaryDTO[];
  userName: string;
  justOnboarded: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const teacher = teacherRole(useTeacherVariant());
  const [docs, setDocs] = useState(initialDocs);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [query, setQuery] = useState("");
  const [dueReviews, setDueReviews] = useState(0);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<DocumentSummaryDTO | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentSummaryDTO | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [showWelcome, setShowWelcome] = useState(justOnboarded);

  const prevStatusRef = useRef<Map<string, DocumentSummaryDTO["status"]>>(
    new Map(initialDocs.map((d) => [d.id, d.status])),
  );
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Theo dõi khi prop server thay đổi (sau router.refresh) — điều chỉnh state ngay khi render.
  const [prevInitialDocs, setPrevInitialDocs] = useState(initialDocs);
  if (prevInitialDocs !== initialDocs) {
    setPrevInitialDocs(initialDocs);
    setDocs(initialDocs);
  }

  // Ghi nhận trạng thái mới nhất từ máy chủ để so sánh khi polling báo xong.
  useEffect(() => {
    for (const d of initialDocs) prevStatusRef.current.set(d.id, d.status);
  }, [initialDocs]);

  const hasProcessing = docs.some((d) => d.status === "processing");

  // Lấy nhanh số câu cần ôn hôm nay để hiện lối tắt ngay trong thư viện.
  useEffect(() => {
    let cancelled = false;
    void apiGet<TodayReviewsDTO>("/api/reviews/today")
      .then((data) => {
        if (!cancelled) setDueReviews(data.totalDue || 0);
      })
      .catch(() => {
        /* bỏ qua lỗi mạng */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Poll trạng thái xử lý khi còn tài liệu đang soạn.
  useEffect(() => {
    if (!hasProcessing) return;
    let cancelled = false;

    const tick = async () => {
      try {
        const data = await apiGet<{
          documents: DocumentSummaryDTO[];
        }>("/api/documents");
        if (cancelled) return;
        setDocs(data.documents);
        for (const d of data.documents) {
          const before = prevStatusRef.current.get(d.id);
          if (before === "processing" && d.status === "ready") {
            toast(
              `${teacher.role} đã soạn xong "${d.title}" — ${d.lessonCount} bài giảng sẵn sàng!`,
              "success",
            );
            requestDueRefresh();
          } else if (before === "processing" && d.status === "error") {
            toast(d.errorMessage || "Có tài liệu chưa soạn được bài giảng.", "error");
          }
          prevStatusRef.current.set(d.id, d.status);
        }
        if (data.documents.some((d) => d.status === "processing")) {
          pollTimer.current = setTimeout(tick, 1500);
        }
      } catch {
        if (!cancelled) pollTimer.current = setTimeout(tick, 3000);
      }
    };

    pollTimer.current = setTimeout(tick, 900);
    return () => {
      cancelled = true;
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [hasProcessing, teacher.role, toast]);

  const counts = useMemo(
    () => ({
      all: docs.length,
      ready: docs.filter((d) => d.status === "ready").length,
      processing: docs.filter((d) => d.status === "processing").length,
      error: docs.filter((d) => d.status === "error").length,
    }),
    [docs],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = docs.filter((d) => {
      if (filter !== "all" && d.status !== filter) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q);
    });
    if (sort === "title") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title, "vi"));
    }
    if (sort === "progress") {
      return [...filtered].sort((a, b) => {
        const pa = a.lessonCount > 0 ? a.completedCount / a.lessonCount : 0;
        const pb = b.lessonCount > 0 ? b.completedCount / b.lessonCount : 0;
        return pb - pa;
      });
    }
    return filtered;
  }, [docs, filter, query, sort]);

  const totals = useMemo(() => {
    let lessons = 0;
    let done = 0;
    for (const d of docs) {
      lessons += d.lessonCount;
      done += d.completedCount;
    }
    return { lessons, done };
  }, [docs]);

  const justOnboardedRef = useRef(justOnboarded);
  useEffect(() => {
    if (!justOnboarded) return;
    // Xoá ?chao=1 khỏi địa chỉ để tải lại trang không hiện lại lời chào.
    const t = setTimeout(() => {
      if (justOnboardedRef.current) {
        router.replace("/thu-vien", { scroll: false });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [justOnboarded, router]);

  const refresh = useCallback(async () => {
    try {
      const data = await apiGet<{ documents: DocumentSummaryDTO[] }>("/api/documents");
      setDocs(data.documents);
    } catch {
      /* giữ nguyên danh sách hiện tại */
    }
  }, []);

  async function handleRename() {
    if (!renameTarget) return;
    const title = renameValue.replace(/\s+/g, " ").trim();
    if (!title) {
      setRenameError("Em hãy nhập tên tài liệu trước nhé.");
      return;
    }
    if (title.length > 120) {
      setRenameError("Tên tài liệu tối đa 120 ký tự.");
      return;
    }
    setBusyId(renameTarget.id);
    try {
      await apiSend(`/api/documents/${renameTarget.id}`, "PATCH", { title });
      setDocs((prev) => prev.map((d) => (d.id === renameTarget.id ? { ...d, title } : d)));
      toast("Đã đổi tên tài liệu.", "success");
      setRenameTarget(null);
      router.refresh();
    } catch (err) {
      setRenameError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleteBusy) return;
    setDeleteBusy(true);
    try {
      await apiSend(`/api/documents/${deleteTarget.id}`, "DELETE");
      setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast("Đã xoá tài liệu khỏi thư viện.", "success");
      requestDueRefresh();
      router.refresh();
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setDeleteBusy(false);
    }
  }

  async function handleRetry(doc: DocumentSummaryDTO) {
    if (busyId) return;
    setBusyId(doc.id);
    try {
      const data = await apiSend<{ document: DocumentSummaryDTO }>(
        `/api/documents/${doc.id}/reprocess`,
        "POST",
      );
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? data.document : d)));
      prevStatusRef.current.set(doc.id, "processing");
      toast(`${teacher.role} đang thử soạn lại tài liệu này.`, "info");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  }

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "Tất cả", count: counts.all },
    { key: "ready", label: "Sẵn sàng", count: counts.ready },
    { key: "processing", label: "Đang soạn", count: counts.processing },
    ...(counts.error > 0 ? [{ key: "error" as FilterKey, label: "Cần thử lại", count: counts.error }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Lời chào vừa hoàn tất khảo sát */}
      {showWelcome ? (
        <div className="glass-card glass-tone-mint anim-fade-up relative overflow-hidden rounded-[26px] px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-ink">
              <GraduationCap className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg font-semibold text-ink">
                Lớp học đã sẵn sàng, {userName.split(" ").slice(-1)[0]} ơi!
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">
                {teacher.role} đã tặng em 2 tài liệu mẫu có bài giảng sẵn. Em có thể học thử ngay,
                hoặc tải tài liệu của riêng mình lên để {teacher.roleLower} soạn bài mới.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openUploadDialog()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-ink transition hover:bg-primary-hover"
                >
                  <UploadCloud className="size-4" aria-hidden />
                  Tải tài liệu đầu tiên
                </button>
                <button
                  type="button"
                  onClick={() => setShowWelcome(false)}
                  className="inline-flex h-9 items-center rounded-full border border-brand/25 bg-surface/70 px-4 text-xs font-semibold text-ink-2 transition hover:bg-surface"
                >
                  Để sau
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-2 transition hover:bg-surface/70"
              aria-label="Đóng lời chào"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}

      {/* Tiêu đề Bento Hero của Thư viện */}
      <SpotlightCard className="relative overflow-hidden rounded-[28px] p-5 sm:p-7">
        <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-75" aria-hidden />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft/80 px-3 py-1 text-xs font-semibold text-brand">
              <span className="live-dot" aria-hidden />
              <span>
                {getGreeting()}, {userName}
              </span>
            </div>
            <h1 className="mt-3 font-serif text-[1.95rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.35rem]">
              Thư viện học tập của em
            </h1>
            <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">
              Mỗi tài liệu là một khóa học tương tác: {teacher.roleLower} soạn bài giảng 5 bước với
              giọng đọc tự nhiên, câu hỏi kiểm tra và lịch ôn tập riêng cho từng phần.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Link
              href="/hoi-dap"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-brand/30 bg-surface/90 px-4 text-sm font-semibold text-brand transition hover:border-brand/50 hover:bg-brand-soft"
            >
              <MessageCircleQuestion className="size-[18px]" aria-hidden />
              <span>Phòng Hỏi đáp AI</span>
            </Link>
            <button
              type="button"
              onClick={() => openUploadDialog()}
              className="btn-vibrant group inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold active:scale-[0.98]"
            >
              <Plus
                className="relative z-10 size-[18px] transition-transform duration-300 group-hover:rotate-90"
                aria-hidden
              />
              <span className="relative z-10">Tải tài liệu lên</span>
            </button>
          </div>
        </div>

        {/* Sơ đồ 4 phân hệ chức năng bài bản ngay trong Thư viện */}
        <div className="relative mt-6 grid gap-2.5 border-t border-line/80 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => openUploadDialog()}
            className="group flex items-start gap-3 rounded-2xl border border-line bg-surface/80 p-3 text-left transition hover:border-brand/40 hover:bg-surface"
          >
            <span className="tile-vibrant tile-violet flex size-9 shrink-0 items-center justify-center rounded-xl">
              <Sparkles className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink group-hover:text-brand">
                1. Soạn bài giảng 5 bước
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                Tải PDF, DOCX, PPTX, TXT
              </span>
            </span>
          </button>

          <Link
            href="/hoi-dap"
            className="group flex items-start gap-3 rounded-2xl border border-line bg-surface/80 p-3 text-left transition hover:border-brand/40 hover:bg-surface"
          >
            <span className="tile-vibrant tile-teal flex size-9 shrink-0 items-center justify-center rounded-xl">
              <MessageCircleQuestion className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink group-hover:text-brand">
                2. Chế độ Hỏi đáp AI
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                Gia sư mở rộng &amp; bám trang
              </span>
            </span>
          </Link>

          <Link
            href="/on-tap"
            className="group flex items-start gap-3 rounded-2xl border border-line bg-surface/80 p-3 text-left transition hover:border-brand/40 hover:bg-surface"
          >
            <span className="tile-vibrant tile-amber flex size-9 shrink-0 items-center justify-center rounded-xl">
              <RotateCcw className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink group-hover:text-brand">
                3. Ôn tập 1 · 3 · 7 ngày
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                {dueReviews > 0 ? `${dueReviews} câu đến hạn hôm nay` : "Củng cố trí nhớ dài hạn"}
              </span>
            </span>
          </Link>

          <Link
            href="/cai-dat"
            className="group flex items-start gap-3 rounded-2xl border border-line bg-surface/80 p-3 text-left transition hover:border-brand/40 hover:bg-surface"
          >
            <span className="tile-vibrant tile-rose flex size-9 shrink-0 items-center justify-center rounded-xl">
              <AudioLines className="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-ink group-hover:text-brand">
                4. Bảng giọng AI tự nhiên
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted">
                Minh Sơn · Oanh · Neural
              </span>
            </span>
          </Link>
        </div>
      </SpotlightCard>

      {/* Lối tắt ôn tập hôm nay khi có câu đến hạn */}
      {dueReviews > 0 ? (
        <SpotlightCard tone="cream" className="rounded-2xl">
          <Link
            href="/on-tap"
            className="group flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="tile-vibrant tile-amber flex size-10 shrink-0 items-center justify-center rounded-xl">
                <RotateCcw className="size-4.5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">
                  Có {dueReviews} câu hỏi đến hạn ôn tập hôm nay
                </p>
                <p className="mt-0.5 truncate text-xs text-ink-2">
                  Dành 2 phút ôn nhanh theo lịch 1 · 3 · 7 ngày để ghi nhớ bền vững.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold text-ink shadow-sm transition group-hover:translate-x-0.5">
              Ôn ngay
              <ArrowRight className="size-3.5 text-brand" aria-hidden />
            </span>
          </Link>
        </SpotlightCard>
      ) : null}

      {/* Thẻ số liệu nhanh Bento */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            icon: Library,
            label: "Tài liệu",
            value: counts.all,
            hint: `${counts.ready} đã sẵn sàng`,
            tone: "tile-vibrant tile-sky",
          },
          {
            icon: BookOpen,
            label: "Bài giảng",
            value: totals.lessons,
            hint: `${teacher.role} đã soạn`,
            tone: "tile-vibrant tile-amber",
          },
          {
            icon: CheckCircle2,
            label: "Đã hoàn thành",
            value: totals.done,
            hint: totals.lessons ? `${pct(totals.done, totals.lessons)}% lộ trình` : "Bắt đầu thôi",
            tone: "tile-vibrant tile-teal",
          },
          {
            icon: Loader2,
            label: "Đang soạn",
            value: counts.processing,
            hint: counts.processing ? `${teacher.role} đang đọc tài liệu` : "Không có tài liệu chờ",
            tone: "tile-vibrant tile-violet",
            spin: counts.processing > 0,
          },
        ].map((stat, idx) => (
          <SpotlightCard
            key={stat.label}
            style={{ animationDelay: `${idx * 55}ms` }}
            className="anim-fade-up flex items-center gap-3.5 rounded-2xl px-4 py-3.5"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                stat.tone,
              )}
            >
              <stat.icon className={cn("size-5", stat.spin && "animate-spin")} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-serif text-[1.55rem] font-semibold leading-none text-ink">
                <AnimatedNumber value={stat.value} />
              </p>
              <p className="mt-1 truncate text-xs font-semibold text-ink-2">{stat.label}</p>
              <p className="truncate text-[11px] text-muted">{stat.hint}</p>
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* Bộ lọc + tìm kiếm */}
      {docs.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Lọc tài liệu">
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition",
                    active
                      ? "border-primary bg-primary text-primary-ink shadow-sm"
                      : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
                  )}
                >
                  {f.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                      active ? "bg-white/18 text-primary-ink" : "bg-surface-2 text-muted",
                    )}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tài liệu…"
                aria-label="Tìm tài liệu"
                className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <div className="relative inline-flex items-center">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 size-3.5 text-muted"
                aria-hidden
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sắp xếp tài liệu"
                className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-surface pl-8 pr-4 text-xs font-semibold text-ink-2 outline-none transition hover:border-line-strong focus:border-brand focus:ring-4 focus:ring-brand/10"
              >
                <option value="recent">Mới nhất</option>
                <option value="progress">Tiến độ</option>
                <option value="title">Tên A–Z</option>
              </select>
            </div>
          </div>
        </div>
      ) : null}

      {/* Danh sách */}
      {docs.length === 0 ? (
        <EmptyLibrary />
      ) : visible.length === 0 ? (
        <div className="glass-chip flex flex-col items-center justify-center rounded-[26px] border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-surface-2 text-muted">
            <Search className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
            Không tìm thấy tài liệu phù hợp
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
            {query
              ? `Không có tài liệu nào khớp với “${query}”. Em thử từ khoá khác hoặc bỏ bộ lọc nhé.`
              : "Chưa có tài liệu nào ở mục này."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
            className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink"
          >
            <RotateCcw className="size-4" aria-hidden />
            Xoá bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((doc, idx) => (
            <div
              key={doc.id}
              className="anim-fade-up flex"
              style={{ animationDelay: `${Math.min(idx * 55, 330)}ms` }}
            >
              <DocumentCard
                doc={doc}
                menuOpen={menuId === doc.id}
                busy={busyId === doc.id}
                onMenuToggle={() => setMenuId((cur) => (cur === doc.id ? null : doc.id))}
                onRename={() => {
                  setRenameTarget(doc);
                  setRenameValue(doc.title);
                  setRenameError(null);
                }}
                onDelete={() => setDeleteTarget(doc)}
                onRetry={() => void handleRetry(doc)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Gợi ý nhỏ cuối trang */}
      {docs.length > 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface/70 px-4 py-3.5 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 leading-relaxed">
            <FileText className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            Em có thể tải lên PDF có chữ, DOCX, PPTX hoặc TXT — hoàn toàn miễn phí, không giới
            hạn lượt tải. Tài liệu đang soạn sẽ tự cập nhật, em không cần tải lại trang.
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand transition hover:gap-2"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Làm mới danh sách
          </button>
        </div>
      ) : null}

      {/* Hộp thoại đổi tên */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => {
          if (!busyId) setRenameTarget(null);
        }}
        title="Đổi tên tài liệu"
        description="Tên mới sẽ hiện trong thư viện và trên đầu mỗi bài giảng."
        className="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRename();
          }}
        >
          <label htmlFor="rename-input" className="text-sm font-semibold text-ink">
            Tên tài liệu
          </label>
          <input
            id="rename-input"
            type="text"
            maxLength={120}
            value={renameValue}
            onChange={(e) => {
              setRenameValue(e.target.value);
              setRenameError(null);
            }}
            className={cn(
              "mt-2 h-11 w-full rounded-xl border bg-surface-2 px-3.5 text-sm font-medium outline-none transition focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/10",
              renameError ? "border-danger" : "border-line",
            )}
          />
          {renameError ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-danger">
              <AlertTriangle className="size-3.5" aria-hidden />
              {renameError}
            </p>
          ) : null}
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              disabled={Boolean(busyId)}
              className="h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink disabled:opacity-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={Boolean(busyId)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink transition hover:bg-primary-hover disabled:opacity-60"
            >
              {busyId ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              Lưu tên mới
            </button>
          </div>
        </form>
      </Modal>

      {/* Hộp thoại xoá */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteBusy) setDeleteTarget(null);
        }}
        title="Xoá tài liệu này?"
        description="Toàn bộ bài giảng, tiến độ, ghi chú và lịch ôn tập của tài liệu sẽ bị xoá theo. Thao tác này không thể hoàn tác."
        className="max-w-md"
      >
        {deleteTarget ? (
          <div className="rounded-2xl border border-line bg-surface-2 px-3.5 py-3">
            <p className="text-sm font-semibold text-ink">{deleteTarget.title}</p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {deleteTarget.fileName} • {deleteTarget.lessonCount} bài giảng
            </p>
          </div>
        ) : null}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            disabled={deleteBusy}
            className="h-10 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink disabled:opacity-50"
          >
            Giữ lại
          </button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={deleteBusy}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-danger px-4 text-sm font-semibold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            {deleteBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            Xoá vĩnh viễn
          </button>
        </div>
      </Modal>
    </div>
  );
}

function EmptyLibrary() {
  const teacher = teacherRole(useTeacherVariant());
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-dashed border-line-strong bg-surface/70 px-6 py-14 text-center sm:py-16">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full bg-brand/10 blur-3xl" aria-hidden />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <FolderOpen className="size-7" aria-hidden />
        </span>
        <h2 className="mt-4 font-serif text-2xl font-semibold tracking-[-0.01em] text-ink">
          Thư viện đang trống
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          Tải lên tài liệu đầu tiên — một chương sách, đề cương ôn thi hay slide bài giảng —{" "}
          {teacher.roleLower} sẽ đọc và soạn thành các bài học ngắn có bảng phấn, câu hỏi kiểm tra
          và lịch ôn tập.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => openUploadDialog()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-ink shadow-[0_16px_30px_-18px_rgba(9, 86, 158,0.9)] transition hover:bg-primary-hover"
          >
            <UploadCloud className="size-4.5" aria-hidden />
            Tải tài liệu lên
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="size-3.5" aria-hidden /> PDF · DOCX · PPTX · TXT
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden /> Soạn bài trong 15–30 giây
          </span>
        </div>
      </div>
    </div>
  );
}
