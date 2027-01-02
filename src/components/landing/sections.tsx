import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Download,
  FileCheck2,
  GraduationCap,
  Layers,
  ListOrdered,
  MessageCircleQuestion,
  Repeat,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  UploadCloud,
  type LucideIcon,
} from "lucide-react";
import { Reveal, SpotlightCard } from "@/components/motion";
import { TeacherDemo } from "./teacher-demo";

/* ──────────────────────────── 1. Quy trình chuẩn hoá 3 bước đối xứng ──────────────────────────── */

export function HowItWorks() {
  const steps: {
    n: string;
    phase: string;
    icon: LucideIcon;
    title: string;
    text: string;
    inputSpec: string;
    outputSpec: string;
    tone: string;
    tags: string[];
  }[] = [
    {
      n: "01",
      phase: "Tiếp nhận & Bóc tách",
      icon: UploadCloud,
      title: "Nhập tài liệu giữ nguyên cấu trúc trang",
      text: "Tải lên tệp PDF, DOCX, PPTX hoặc TXT. Bộ đọc bóc tách sạch văn bản theo từng trang và lưu trữ cục bộ ngay trên thiết bị của bạn.",
      inputSpec: "PDF · DOCX · PPTX · TXT",
      outputSpec: "Văn bản chuẩn hoá theo số trang",
      tone: "tile-vibrant tile-violet",
      tags: ["Không cần tài khoản", "Bảo toàn trang nguồn"],
    },
    {
      n: "02",
      phase: "Biên soạn Sư phạm",
      icon: Sparkles,
      title: "Tổ chức thành lộ trình bài giảng 5 bước",
      text: "Hệ thống chia chương dài thành các bài học 5 phút gồm: Mở đầu gợi mở → Giảng giải cốt lõi → Ví dụ thực tế → Hỏi nhanh → Tóm tắt.",
      inputSpec: "Các đoạn trích theo chương",
      outputSpec: "Bảng phấn + Lời giảng + Trắc nghiệm",
      tone: "tile-vibrant tile-teal",
      tags: ["Khoảng 20 giây chuẩn bị", "Đối chiếu tài liệu gốc"],
    },
    {
      n: "03",
      phase: "Học tập & Ghi nhớ sâu",
      icon: BookOpen,
      title: "Nghe giảng tự nhiên, hỏi đáp AI & ôn 1 · 3 · 7",
      text: "Thầy Minh và Cô My đứng lớp với giọng đọc tự nhiên, hỗ trợ hỏi đáp AI chuyên sâu và tự động lên lịch nhắc ôn các câu dễ nhầm.",
      inputSpec: "Tương tác nghe · hỏi · kiểm tra",
      outputSpec: "Trí nhớ dài hạn bền vững",
      tone: "tile-vibrant tile-amber",
      tags: ["Giọng Minh Sơn · Oanh · Adam", "Chu kỳ Ebbinghaus 1·3·7"],
    },
  ];

  return (
    <section id="cach-hoat-dong" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Khối tiêu đề căn chuẩn trung tâm */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="section-eyebrow">
            <Layers className="size-3.5" aria-hidden />
            Quy trình học tập chuẩn hoá
          </span>
          <h2 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            Từ tập tài liệu dày đến{" "}
            <span className="italic hero-gradient-text">lộ trình học bài bản.</span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2">
            Mọi bước từ đọc tệp, biên soạn bảng phấn, hỏi đáp gia sư AI đến ôn tập ngắt quãng đều
            được thiết kế theo một luồng sư phạm mạch lạc, không rời rạc.
          </p>

          {/* Thanh thông số kỹ thuật tổng quan */}
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-line bg-surface/80 p-2 shadow-sm backdrop-blur">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-2">
              <Clock3 className="size-3.5 text-brand" aria-hidden />
              ~20 giây soạn xong bài
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-2">
              <ShieldCheck className="size-3.5 text-success" aria-hidden />
              Trích dẫn số trang minh bạch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-2">
              <BrainCircuit className="size-3.5 text-brand" aria-hidden />
              Tích hợp Phòng Hỏi đáp AI
            </span>
          </div>
        </Reveal>

        {/* Lưới 3 cột cân đối, chiều cao đồng nhất */}
        <ol className="mt-11 grid gap-5 lg:grid-cols-3">
          {steps.map((step, index) => (
            <Reveal key={step.n} as="li" delay={index * 90} variant="up" className="flex">
              <SpotlightCard className="group flex w-full flex-col justify-between rounded-[26px] p-6 transition-transform duration-300 hover:-translate-y-0.5">
                <div>
                  {/* Thanh đầu thẻ đồng nhất */}
                  <div className="flex items-center justify-between gap-3 border-b border-line/80 pb-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${step.tone}`}
                      >
                        <step.icon className="size-5" aria-hidden />
                      </span>
                      <div>
                        <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand">
                          Bước {step.n}
                        </span>
                        <span className="text-xs font-semibold text-muted">{step.phase}</span>
                      </div>
                    </div>
                    <span className="rounded-full border border-line bg-surface-2 px-2.5 py-1 font-mono text-xs font-bold text-ink-2">
                      {step.n}/03
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-[1.28rem] font-semibold leading-snug text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[0.93rem] leading-relaxed text-ink-2">{step.text}</p>
                </div>

                <div className="mt-5 space-y-3">
                  {/* Bảng Đầu vào → Đầu ra bài bản */}
                  <div className="rounded-2xl border border-line bg-surface-2/85 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-muted">Đầu vào:</span>
                      <span className="font-semibold text-ink">{step.inputSpec}</span>
                    </div>
                    <div className="my-1.5 border-t border-dashed border-line" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-muted">Kết quả:</span>
                      <span className="font-semibold text-brand">{step.outputSpec}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-2"
                      >
                        <FileCheck2 className="size-3 text-brand" aria-hidden />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ──────────────────────────── 2. Phòng học thử trực quan ──────────────────────────── */

export function DemoSection() {
  const pills = [
    "Bảng phấn xanh rừng ngọc tự viết theo lời giảng",
    "Giọng giảng Thầy Minh & Cô My tự nhiên, truyền cảm",
    "Phụ đề tô sáng từng từ đồng bộ nhịp nói",
  ];

  return (
    <section
      id="xem-thu"
      className="relative scroll-mt-24 border-y border-line/80 bg-surface/40 py-16 backdrop-blur-[2px] sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">Phòng học trực tiếp</span>
          <h2 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            Bấm Phát để{" "}
            <span className="italic hero-gradient-text">nghe thầy cô giảng thử.</span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2">
            Trải nghiệm trực tiếp sự đồng bộ giữa giọng đọc AI, chữ viết bảng phấn, phụ đề tô sáng
            từng từ và cử chỉ của giáo viên.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {pills.map((p) => (
              <span
                key={p}
                className="glass-chip inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-ink-2"
              >
                <CheckCircle2 className="size-3.5 text-success" aria-hidden />
                {p}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal variant="scale" delay={100} className="relative mx-auto mt-9 max-w-4xl">
          <div
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[36px] bg-gradient-to-r from-primary/22 via-[#14b8a6]/18 to-[#ec4899]/20 blur-2xl"
            aria-hidden
          />
          <TeacherDemo />
        </Reveal>
      </div>
    </section>
  );
}

/* ──────────────────────────── 3. Hệ thống tính năng bài bản: 3 Trụ cột × 6 Phân hệ đồng nhất ──────────────────────────── */

export function FeaturesSection() {
  const pillars = [
    {
      code: "TRỤ CỘT I",
      title: "Tiếp thu bài giảng",
      desc: "Biến văn bản tĩnh thành tiết học có bảng phấn và giọng giảng tự nhiên.",
      modules: "Phân hệ 01 · 02",
      tone: "border-primary/25 bg-brand-soft/60 text-brand",
    },
    {
      code: "TRỤ CỘT II",
      title: "Tương tác & Cá nhân hoá",
      desc: "Đối thoại hai chiều với AI và điều chỉnh độ sâu phù hợp từng trình độ.",
      modules: "Phân hệ 03 · 04",
      tone: "border-[#0d9488]/30 bg-success-soft/60 text-success",
    },
    {
      code: "TRỤ CỘT III",
      title: "Củng cố & Lưu trữ",
      desc: "Kiểm tra phản xạ, nhắc ôn ngắt quãng 1·3·7 ngày và sao lưu riêng tư.",
      modules: "Phân hệ 05 · 06",
      tone: "border-accent/35 bg-accent-soft/65 text-accent-ink",
    },
  ];

  const phases = ["1. Mở đầu", "2. Giảng giải", "3. Ví dụ", "4. Hỏi nhanh", "5. Tóm tắt"];

  return (
    <section id="tinh-nang" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Tiêu đề kiến trúc hệ thống */}
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="section-eyebrow">Kiến trúc tính năng</span>
          <h2 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            Sáu phân hệ đồng bộ để{" "}
            <span className="italic hero-gradient-text">hiểu sâu và nhớ bền.</span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2">
            Được tổ chức bài bản theo 3 trụ cột sư phạm khép kín: nghe giảng trực quan, hỏi đáp AI
            chuyên sâu và củng cố trí nhớ dài hạn.
          </p>
        </Reveal>

        {/* Sơ đồ 3 Trụ cột Sư phạm phía trên */}
        <Reveal delay={60} className="mt-9">
          <div className="grid gap-3 md:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.code}
                className="glass-card flex flex-col justify-between rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.12em] ${pillar.tone}`}
                  >
                    {pillar.code}
                  </span>
                  <span className="text-[11px] font-semibold text-muted">{pillar.modules}</span>
                </div>
                <h3 className="mt-2.5 font-serif text-base font-semibold text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-2">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Lưới 6 Phân hệ chuẩn mực (3 cột × 2 hàng đồng bộ cấu trúc thẻ) */}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Phân hệ 01: Kịch bản giảng 5 bước */}
          <Reveal className="flex" delay={0}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 01 · Tiếp thu
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-[10.5px] font-bold text-success">
                    <ShieldCheck className="size-3" aria-hidden />
                    Bám trang gốc
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-violet flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <ListOrdered className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Kịch bản giảng 5 bước &amp; Bảng phấn
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Mỗi bài học dẫn dắt tuần tự từ câu hỏi gợi mở, bóc tách khái niệm, ví dụ minh hoạ
                  đến đúc kết cuối bài — mọi câu giảng đều đính kèm số trang nguồn.
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-surface-2/85 p-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
                  Chu trình 5 pha trên bảng phấn
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {phases.map((p) => (
                    <span
                      key={p}
                      className="rounded-lg border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink-2"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Phân hệ 02: Bảng giọng giảng AI tự nhiên Minh Sơn & Oanh + Neural */}
          <Reveal className="flex" delay={60}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 02 · Âm thanh
                  </span>
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10.5px] font-bold text-brand">
                    ElevenLabs &amp; Neural
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-teal flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <AudioLines className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Bảng giọng Minh Sơn, Oanh &amp; Adam
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Tích hợp sẵn giọng <strong>Minh Sơn</strong> cho Thầy Minh và giọng{" "}
                  <strong>Oanh</strong> cho Cô My trong bảng giọng ElevenLabs, cùng giọng Neural
                  trầm ấm miễn phí ngay trên máy.
                </p>
              </div>

              <div className="mt-5 space-y-1.5 rounded-2xl border border-line bg-surface-2/85 p-3 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-surface px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <GraduationCap className="size-3.5 text-brand" aria-hidden />
                    Thầy Minh
                  </span>
                  <span className="font-semibold text-brand">Minh Sơn · Adam 24 kHz</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-surface px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <GraduationCap className="size-3.5 text-brand" aria-hidden />
                    Cô My
                  </span>
                  <span className="font-semibold text-brand">Oanh · Sarah &amp; Neural</span>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Phân hệ 03: Chế độ Hỏi đáp AI kép */}
          <Reveal className="flex" delay={120}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 03 · Đối thoại
                  </span>
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10.5px] font-bold text-brand">
                    Mới · 2 chế độ
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-rose flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <MessageCircleQuestion className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Chế độ Hỏi đáp từ AI chuyên sâu
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Linh hoạt chuyển giữa <strong>Tra cứu bám tài liệu</strong> (trích dẫn chính xác
                  số trang) và <strong>Gia sư AI mở rộng</strong> (giải thích sâu, ví dụ thực tế và
                  đọc to câu trả lời).
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-surface-2/85 p-3">
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                  <span className="inline-flex items-center justify-center gap-1 rounded-xl bg-primary px-2 py-1.5 text-primary-ink">
                    <Sparkles className="size-3" aria-hidden />
                    Gia sư mở rộng
                  </span>
                  <span className="inline-flex items-center justify-center gap-1 rounded-xl border border-line bg-surface px-2 py-1.5 text-ink-2">
                    <BookOpenCheck className="size-3 text-brand" aria-hidden />
                    Bám sát trang
                  </span>
                </div>
                <Link
                  href="/hoi-dap"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Khám phá Phòng Hỏi đáp AI
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Phân hệ 04: 3 Cấp độ sâu thích ứng */}
          <Reveal className="flex" delay={180}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 04 · Cá nhân hoá
                  </span>
                  <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
                    3 cấp độ
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-sky flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <SlidersHorizontal className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Ba độ sâu bài giảng thích ứng
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Chuyển tức thì giữa <strong>Dễ hơn</strong> khi mới làm quen khái niệm,{" "}
                  <strong>Bình thường</strong> cho buổi học chuẩn và <strong>Sâu hơn</strong> khi
                  cần phân tích mở rộng để ôn thi.
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-surface-2/85 p-2">
                <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-semibold">
                  <span className="rounded-xl bg-surface py-2 text-ink-2">Dễ hơn</span>
                  <span className="rounded-xl bg-primary py-2 text-primary-ink shadow-sm">
                    Bình thường
                  </span>
                  <span className="rounded-xl bg-surface py-2 text-ink-2">Sâu hơn</span>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Phân hệ 05: Kiểm tra phản xạ & Chu kỳ ôn 1 · 3 · 7 ngày */}
          <Reveal className="flex" delay={240}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 05 · Ghi nhớ
                  </span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10.5px] font-bold text-accent-ink">
                    Chu kỳ 1 · 3 · 7
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-amber flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <Repeat className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Trắc nghiệm &amp; Nhắc ôn ngắt quãng
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Mỗi bài kết thúc bằng bộ câu hỏi kiểm tra kèm giải thích trang nguồn. Câu trả lời
                  chưa vững tự động vào lịch nhắc ôn sau 1, 3 và 7 ngày.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface-2/85 p-2.5 text-center">
                {[
                  { d: "Ngày 1", s: "Gợi nhớ" },
                  { d: "Ngày 3", s: "Củng cố" },
                  { d: "Ngày 7", s: "Thuộc bền" },
                ].map((stage) => (
                  <div key={stage.d} className="rounded-xl bg-surface px-2 py-2">
                    <span className="block text-xs font-bold text-ink">{stage.d}</span>
                    <span className="mt-0.5 block text-[10.5px] text-muted">{stage.s}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Phân hệ 06: Ghi chú theo câu & Sao lưu riêng tư */}
          <Reveal className="flex" delay={300}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[26px] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-brand">
                    Phân hệ 06 · Sổ tay &amp; Dữ liệu
                  </span>
                  <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
                    100% riêng tư
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="tile-vibrant tile-violet flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <StickyNote className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">
                    Ghi chú theo câu &amp; Sao lưu JSON
                  </h3>
                </div>

                <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">
                  Đính ghi chú trực tiếp vào từng câu giảng kèm phím tắt thao tác nhanh (
                  <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-bold">
                    Space
                  </kbd>
                  ,{" "}
                  <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-bold">
                    R
                  </kbd>
                  ,{" "}
                  <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-bold">
                    N
                  </kbd>
                  ) và xuất tệp sao lưu toàn bộ tiến độ về máy.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-surface-2/85 px-3.5 py-3 text-xs">
                <span className="font-semibold text-ink-2">Lưu cục bộ · Không cần đăng nhập</span>
                <span className="inline-flex items-center gap-1 font-bold text-brand">
                  <Download className="size-3.5" aria-hidden />
                  Sao lưu JSON
                </span>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
