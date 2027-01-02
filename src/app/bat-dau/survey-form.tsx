"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Backpack,
  BookOpen,
  Check,
  Clock3,
  GraduationCap,
  Layers,
  Loader2,
  MessageCircleQuestion,
  Repeat,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { AuroraBackdrop } from "@/components/aurora-backdrop";
import { Logo } from "@/components/logo";
import { SpotlightCard } from "@/components/motion";
import { Teacher } from "@/components/teacher";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiSend, errorMessage } from "@/lib/client";
import { PUPIL_GRADES, STUDENT_YEARS } from "@/lib/constants";
import type { LearnerType, UserPublic } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTRO_PILLARS = [
  {
    step: "01",
    icon: Layers,
    tone: "tile-vibrant tile-violet",
    title: "Biến tài liệu dài thành bài giảng 5 bước",
    desc: "Tải lên PDF, DOCX, PPTX hoặc TXT — EduFlow tự tách chương và biên soạn lộ trình Mở đầu, Giảng giải, Ví dụ, Hỏi nhanh và Tóm tắt bám sát từng trang.",
  },
  {
    step: "02",
    icon: AudioLines,
    tone: "tile-vibrant tile-teal",
    title: "Bảng phấn trực quan & Giọng đọc tự nhiên",
    desc: "Thầy Minh và Cô My đứng lớp viết bảng phấn, đọc bài bằng giọng Neural miễn phí ngay trên máy hoặc kết nối giọng Minh Sơn & Oanh trên ElevenLabs.",
  },
  {
    step: "03",
    icon: MessageCircleQuestion,
    tone: "tile-vibrant tile-rose",
    title: "Chế độ Hỏi đáp từ AI thông minh",
    desc: "Hỏi trực tiếp để tra cứu chính xác thông tin kèm số trang trong tài liệu, hoặc chuyển sang Gia sư AI mở rộng để giải thích sâu và lấy thêm ví dụ.",
  },
  {
    step: "04",
    icon: Repeat,
    tone: "tile-vibrant tile-amber",
    title: "Kiểm tra nhanh & Ôn tập 1 · 3 · 7 ngày",
    desc: "Mỗi bài giảng đi kèm 3 câu trắc nghiệm có giải thích chi tiết. Những câu làm sai tự động được nhắc ôn đúng chu kỳ 1, 3 và 7 ngày để nhớ bền vững.",
  },
] as const;

export function SurveyForm() {
  const router = useRouter();
  const [stage, setStage] = useState<"intro" | "profile">("intro");
  const [name, setName] = useState("");
  const [learnerType, setLearnerType] = useState<LearnerType | null>(null);
  const [grade, setGrade] = useState("");
  const [major, setMajor] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<"name" | "type" | "grade" | "major" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function chooseType(type: LearnerType) {
    setLearnerType(type);
    setFieldError(null);
    setError(null);
    if (type === "pupil") {
      setGrade((PUPIL_GRADES as readonly string[]).includes(grade) ? grade : "Lớp 10");
    } else {
      setGrade((STUDENT_YEARS as readonly string[]).includes(grade) ? grade : "Năm 1");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setFieldError(null);

    const cleanName = name.replace(/\s+/g, " ").trim();
    if (cleanName.length < 2) {
      setFieldError("name");
      setError("Em hãy nhập họ tên (ít nhất 2 ký tự) để thầy cô biết cách xưng hô nhé.");
      return;
    }
    if (!learnerType) {
      setFieldError("type");
      setError("Em chọn giúp thầy: em đang là học sinh hay sinh viên?");
      return;
    }
    if (!grade) {
      setFieldError("grade");
      setError(
        learnerType === "pupil"
          ? "Em hãy chọn lớp đang học nhé."
          : "Em hãy chọn năm đang học nhé.",
      );
      return;
    }
    if (learnerType === "student" && major.trim().length < 2) {
      setFieldError("major");
      setError("Em nhập giúp thầy ngành học của mình nhé (ví dụ: Công nghệ thông tin).");
      return;
    }

    setSubmitting(true);
    try {
      await apiSend<{ user: UserPublic }>("/api/profile", "POST", {
        name: cleanName,
        learnerType,
        grade,
        major: learnerType === "student" ? major.trim() : "",
      });
      router.replace("/thu-vien?chao=1");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="paper-texture relative flex min-h-dvh flex-col">
      <AuroraBackdrop variant="app" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:px-8">
        <Logo />

        {/* Thanh tiến trình 2 bước rõ ràng */}
        <div
          className="hidden items-center gap-1 rounded-full border border-line bg-surface/85 p-1 shadow-sm backdrop-blur sm:inline-flex"
          role="tablist"
          aria-label="Các bước bắt đầu"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stage === "intro"}
            onClick={() => setStage("intro")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
              stage === "intro"
                ? "bg-primary text-primary-ink shadow-sm"
                : "text-ink-2 hover:text-ink",
            )}
          >
            <span className="font-bold">1.</span> Giới thiệu EduFlow
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stage === "profile"}
            onClick={() => setStage("profile")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
              stage === "profile"
                ? "bg-primary text-primary-ink shadow-sm"
                : "text-ink-2 hover:text-ink",
            )}
          >
            <span className="font-bold">2.</span> Hồ sơ học tập
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface/85 px-4 text-sm font-medium text-ink-2 backdrop-blur transition hover:border-line-strong hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Trang chủ</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 pb-12 pt-2 sm:px-6 lg:px-8">
        {stage === "intro" ? (
          /* ───────── Bước 1: Giới thiệu tổng quan trang web khi bắt đầu ───────── */
          <section className="anim-fade-up space-y-6">
            <div className="deep-sky relative overflow-hidden rounded-[30px] p-6 shadow-[0_28px_60px_-28px_rgba(32,18,98,0.65)] sm:p-9 lg:p-10">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)",
                  backgroundSize: "22px 22px",
                }}
                aria-hidden
              />
              <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#99f6e4]">
                    <Sparkles className="size-3.5" aria-hidden />
                    Chào mừng đến với EduFlow
                  </span>
                  <h1 className="mt-4 font-serif text-[2rem] font-semibold leading-[1.12] tracking-[-0.02em] text-white sm:text-[2.6rem]">
                    Không gian tự học thông minh theo{" "}
                    <span className="italic text-[#fbd37a]">lộ trình liền mạch.</span>
                  </h1>
                  <p className="mt-3.5 max-w-2xl text-[0.98rem] leading-relaxed text-[#e2ddff] sm:text-base">
                    EduFlow giúp học sinh và sinh viên chuyển những tệp tài liệu dày đặc chữ thành
                    bài giảng ngắn gọn có thầy cô đứng bảng, giọng đọc tự nhiên, chế độ hỏi đáp AI
                    và lịch ôn tập khoa học — hoàn toàn miễn phí và không cần đăng ký tài khoản.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold text-white/90">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
                      <ShieldCheck className="size-3.5 text-[#99f6e4]" aria-hidden />
                      Dữ liệu lưu riêng tư trên máy
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
                      <BookOpen className="size-3.5 text-[#fbd37a]" aria-hidden />
                      Tặng sẵn 2 khóa học mẫu
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
                      <Clock3 className="size-3.5 text-[#99f6e4]" aria-hidden />
                      Khởi tạo chỉ 30 giây
                    </span>
                  </div>
                </div>

                <div className="hidden items-end justify-center gap-3 lg:flex">
                  <Teacher
                    decorative
                    variant="thay"
                    speaking={false}
                    gesture="wave"
                    className="h-[190px] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.35)]"
                  />
                  <Teacher
                    decorative
                    variant="co"
                    speaking={false}
                    gesture="open"
                    className="h-[184px] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.35)]"
                  />
                </div>
              </div>
            </div>

            {/* 4 trụ cột giới thiệu trang web bài bản */}
            <div className="grid gap-4 sm:grid-cols-2">
              {INTRO_PILLARS.map((item) => (
                <SpotlightCard
                  key={item.step}
                  as="article"
                  className="flex flex-col justify-between rounded-[24px] p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`flex size-11 items-center justify-center rounded-2xl ${item.tone}`}
                      >
                        <item.icon className="size-5" aria-hidden />
                      </span>
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                        Trụ cột {item.step}
                      </span>
                    </div>
                    <h2 className="mt-4 font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.desc}</p>
                  </div>
                </SpotlightCard>
              ))}
            </div>

            <div className="glass-card flex flex-col items-center justify-between gap-4 rounded-[24px] p-5 sm:flex-row sm:px-7">
              <div>
                <p className="font-serif text-lg font-semibold text-ink">
                  Sẵn sàng cá nhân hoá lớp học của riêng em?
                </p>
                <p className="mt-0.5 text-sm text-ink-2">
                  Chỉ 3 thông tin ngắn để thầy cô xưng hô đúng tên và chọn ví dụ vừa sức với em.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStage("profile")}
                className="btn-vibrant group inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold active:scale-[0.98] sm:w-auto"
              >
                <span className="relative z-10">Tiếp tục thiết lập hồ sơ</span>
                <ArrowRight
                  className="relative z-10 size-4.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </button>
            </div>
          </section>
        ) : (
          /* ───────── Bước 2: Thiết lập hồ sơ học tập 30 giây ───────── */
          <div className="anim-fade-up grid items-stretch gap-6 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
            <aside className="deep-sky relative order-2 overflow-hidden rounded-[28px] shadow-[0_30px_60px_-30px_rgb(var(--shadow)/0.6)] lg:order-1">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.15]"
                style={{
                  backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)",
                  backgroundSize: "22px 22px",
                }}
                aria-hidden
              />
              <div className="relative flex h-full flex-col px-6 pb-0 pt-7 sm:px-8 sm:pt-8">
                <button
                  type="button"
                  onClick={() => setStage("intro")}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#e2ddff] transition hover:bg-white/20"
                >
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Xem lại giới thiệu EduFlow
                </button>
                <h1 className="mt-4 font-serif text-3xl font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[2.35rem]">
                  Chào em, thầy là <span className="italic text-[#fbd37a]">Minh</span>.
                </h1>
                <p className="mt-3 max-w-md text-[0.96rem] leading-relaxed text-[#dfd9ff]">
                  Cho thầy biết tên và lớp/ngành của em — thầy cùng cô My sẽ gọi đúng tên em và điều
                  chỉnh ví dụ bài giảng phù hợp nhất.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#ece8ff]">
                  {[
                    { icon: Clock3, text: "Hoàn tất trong 30 giây, đổi lại bất cứ lúc nào" },
                    { icon: ShieldCheck, text: "Không cần email, số điện thoại hay mật khẩu" },
                    { icon: GraduationCap, text: "Mở ngay 2 khóa học mẫu & Chế độ Hỏi đáp AI" },
                  ].map((item) => (
                    <li key={item.text} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/12 text-[#99f6e4]">
                        <item.icon className="size-3.5" aria-hidden />
                      </span>
                      <span className="leading-relaxed">{item.text}</span>
                    </li>
                  ))}
                </ul>

                <div className="relative mt-auto flex justify-end pt-4">
                  <Teacher
                    decorative
                    speaking={false}
                    gesture="wave"
                    className="h-[220px] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.32)] sm:h-[250px]"
                  />
                </div>
              </div>
            </aside>

            <section className="order-1 flex flex-col justify-center lg:order-2">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="glass-card rounded-[28px] p-5 sm:p-8"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                      <UserRound className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                        Bước 2 / 2 • Hồ sơ cá nhân
                      </p>
                      <h2 className="font-serif text-2xl font-semibold tracking-[-0.01em] text-ink">
                        Làm quen với thầy cô
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStage("intro")}
                    className="text-xs font-semibold text-brand hover:underline sm:hidden"
                  >
                    Giới thiệu
                  </button>
                </div>

                {error ? (
                  <div
                    role="alert"
                    className="anim-fade-in mt-5 flex items-start justify-between gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
                  >
                    <span className="leading-relaxed">{error}</span>
                    <button
                      type="button"
                      onClick={() => setError(null)}
                      className="-mr-1 -mt-0.5 rounded-full p-1 text-danger/70 hover:bg-danger/10 hover:text-danger"
                      aria-label="Đóng thông báo lỗi"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                ) : null}

                <div className="mt-6 space-y-6">
                  <div>
                    <label htmlFor="survey-name" className="text-sm font-semibold text-ink">
                      1. Họ và tên của em
                    </label>
                    <input
                      id="survey-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={40}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldError === "name") setFieldError(null);
                      }}
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      aria-invalid={fieldError === "name"}
                      className={cn(
                        "mt-2 h-12 w-full rounded-2xl border bg-surface-2 px-4 text-[0.98rem] font-medium outline-none transition placeholder:font-normal focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/12",
                        fieldError === "name" ? "border-danger" : "border-line",
                      )}
                    />
                  </div>

                  <fieldset>
                    <legend className="text-sm font-semibold text-ink">2. Em đang là…</legend>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      {(
                        [
                          {
                            value: "pupil" as LearnerType,
                            label: "Học sinh",
                            hint: "THCS & THPT • Lớp 6 – 12",
                            icon: Backpack,
                          },
                          {
                            value: "student" as LearnerType,
                            label: "Sinh viên",
                            hint: "Cao đẳng & Đại học",
                            icon: GraduationCap,
                          },
                        ] as const
                      ).map((opt) => {
                        const selected = learnerType === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => chooseType(opt.value)}
                            aria-pressed={selected}
                            className={cn(
                              "flex items-center gap-3.5 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200",
                              selected
                                ? "border-brand bg-brand-soft shadow-sm"
                                : fieldError === "type"
                                  ? "border-danger/60 bg-surface-2 hover:bg-surface"
                                  : "border-line bg-surface-2 hover:border-line-strong hover:bg-surface",
                            )}
                          >
                            <span
                              className={cn(
                                "flex size-11 shrink-0 items-center justify-center rounded-xl transition",
                                selected ? "bg-primary text-primary-ink" : "bg-surface text-brand",
                              )}
                            >
                              <opt.icon className="size-5" aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[0.98rem] font-semibold text-ink">
                                {opt.label}
                              </span>
                              <span className="mt-0.5 block text-xs text-muted">{opt.hint}</span>
                            </span>
                            <span
                              className={cn(
                                "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition",
                                selected ? "border-brand bg-brand text-surface" : "border-line-strong",
                              )}
                              aria-hidden
                            >
                              {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {learnerType === null ? (
                    <div className="rounded-2xl border border-dashed border-line-strong bg-surface-2/60 px-4 py-3.5 text-xs leading-relaxed text-muted">
                      Chọn <strong>Học sinh</strong> hoặc <strong>Sinh viên</strong> ở trên để hiển
                      thị câu số 3 phù hợp với em.
                    </div>
                  ) : learnerType === "pupil" ? (
                    <div>
                      <p className="text-sm font-semibold text-ink">3. Em đang học lớp mấy?</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {PUPIL_GRADES.map((g) => {
                          const selected = grade === g;
                          return (
                            <button
                              key={g}
                              type="button"
                              onClick={() => {
                                setGrade(g);
                                if (fieldError === "grade") setFieldError(null);
                              }}
                              aria-pressed={selected}
                              className={cn(
                                "h-10 rounded-full border px-4 text-sm font-semibold transition",
                                selected
                                  ? "border-primary bg-primary text-primary-ink shadow-sm"
                                  : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:bg-surface",
                              )}
                            >
                              {g}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          3. Em đang học năm thứ mấy?
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {STUDENT_YEARS.map((y) => {
                            const selected = grade === y;
                            return (
                              <button
                                key={y}
                                type="button"
                                onClick={() => {
                                  setGrade(y);
                                  if (fieldError === "grade") setFieldError(null);
                                }}
                                aria-pressed={selected}
                                className={cn(
                                  "h-10 rounded-full border px-4 text-sm font-semibold transition",
                                  selected
                                    ? "border-primary bg-primary text-primary-ink shadow-sm"
                                    : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:bg-surface",
                                )}
                              >
                                {y}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="survey-major" className="text-sm font-semibold text-ink">
                          Ngành học của em
                        </label>
                        <input
                          id="survey-major"
                          name="major"
                          type="text"
                          maxLength={60}
                          value={major}
                          onChange={(e) => {
                            setMajor(e.target.value);
                            if (fieldError === "major") setFieldError(null);
                          }}
                          placeholder="Ví dụ: Công nghệ thông tin"
                          aria-invalid={fieldError === "major"}
                          className={cn(
                            "mt-2 h-12 w-full rounded-2xl border bg-surface-2 px-4 text-[0.98rem] font-medium outline-none transition placeholder:font-normal focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/12",
                            fieldError === "major" ? "border-danger" : "border-line",
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-vibrant group mt-7 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="relative z-10 size-5 animate-spin" aria-hidden />
                      <span className="relative z-10">Đang mở không gian học tập…</span>
                    </>
                  ) : (
                    <>
                      <span className="relative z-10">Hoàn tất &amp; vào thư viện</span>
                      <ArrowRight
                        className="relative z-10 size-5 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden
                      />
                    </>
                  )}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
