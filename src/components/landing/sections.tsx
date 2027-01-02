import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  Clock3,
  Download,
  FileCheck2,
  ListOrdered,
  MessageCircleQuestion,
  Repeat,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  UploadCloud,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { Reveal, SpotlightCard } from "@/components/motion";
import { TeacherDemo } from "./teacher-demo";

/* ──────────────────────────── 1. Cách hoạt động: Bố cục Tạp chí Cột Neo + Dòng thời gian dọc ──────────────────────────── */

export function HowItWorks() {
  const steps: {
    n: string;
    icon: LucideIcon;
    title: string;
    text: string;
    tone: string;
    tags: string[];
  }[] = [
    {
      n: "01",
      icon: UploadCloud,
      title: "Thả tài liệu bất kỳ vào thư viện",
      text: "Nhận trọn vẹn PDF, DOCX, PPTX hoặc TXT. Bộ phân tích bóc tách từng trang sạch sẽ và lưu trữ ngay trên thiết bị của bạn.",
      tone: "tile-vibrant tile-violet",
      tags: ["PDF · DOCX · PPTX · TXT", "Giữ nguyên số trang"],
    },
    {
      n: "02",
      icon: Sparkles,
      title: "AI chia chương thành lộ trình 5 bước",
      text: "Thay vì bản tóm tắt khô khan, EduFlow dựng kịch bản giảng gồm: Mở đầu gợi mở → Giải thích cốt lõi → Ví dụ đời sống → Hỏi nhanh → Tóm tắt.",
      tone: "tile-vibrant tile-teal",
      tags: ["Bảng phấn trực quan", "Đối chiếu tài liệu gốc"],
    },
    {
      n: "03",
      icon: BookOpen,
      title: "Nghe giọng Adam trầm ấm & ôn tập nhớ lâu",
      text: "Thầy Minh và Cô My đứng lớp giảng bài tự nhiên ngay trên máy. Học xong làm 3 câu kiểm tra và được nhắc ôn tự động sau 1 · 3 · 7 ngày.",
      tone: "tile-vibrant tile-amber",
      tags: ["Giọng Adam 24 kHz", "Chu kỳ ôn 1 · 3 · 7 ngày"],
    },
  ];

  return (
    <section id="cach-hoat-dong" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14 lg:px-8">
        {/* Cột trái cố định khi cuộn (Editorial Sticky Intro) */}
        <Reveal className="lg:sticky lg:top-28">
          <span className="section-eyebrow">Quy trình tự học mới</span>
          <h2 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            Từ tập tài liệu dày đến{" "}
            <span className="italic hero-gradient-text">tiết học 5 phút.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-2">
            Không còn cảnh mở file PDF hàng chục trang rồi bỏ dở. Mọi thứ được chia nhỏ vừa sức và
            dẫn dắt liền mạch từ đầu đến cuối.
          </p>

          <SpotlightCard tone="mint" className="mt-6 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span className="tile-vibrant tile-teal flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Clock3 className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">Chỉ khoảng 20 giây chuẩn bị</p>
                <p className="mt-0.5 text-xs text-ink-2">
                  Tự động tạo bài giảng, bảng phấn và câu hỏi trắc nghiệm.
                </p>
              </div>
            </div>
          </SpotlightCard>

          <div className="mt-6">
            <Link
              href="/thu-vien"
              className="btn-vibrant group inline-flex h-11 items-center gap-2 rounded-full px-5.5 text-sm font-semibold active:scale-[0.98]"
            >
              <span className="relative z-10">Thử với tài liệu của bạn</span>
              <ArrowRight
                className="relative z-10 size-4 transition-transform group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
        </Reveal>

        {/* Cột phải: Dòng thời gian dọc nối liền 3 bước */}
        <div className="relative pl-4 sm:pl-7">
          <div
            className="pointer-events-none absolute bottom-8 left-0 top-8 w-[2px] rounded-full bg-gradient-to-b from-primary via-[#14b8a6] to-accent"
            aria-hidden
          />

          <ol className="space-y-5">
            {steps.map((step, index) => (
              <Reveal key={step.n} as="li" delay={index * 100} variant="up" className="relative">
                {/* Nút mốc trên trục thời gian */}
                <span
                  className="absolute -left-[22px] top-7 flex size-3.5 items-center justify-center rounded-full border-2 border-surface bg-primary shadow-sm sm:-left-[34px]"
                  aria-hidden
                />
                <SpotlightCard className="group rounded-[26px] p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex size-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${step.tone}`}
                      >
                        <step.icon className="size-5" aria-hidden />
                      </span>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">
                          Bước {step.n}
                        </span>
                        <h3 className="font-serif text-[1.26rem] font-semibold leading-snug text-ink">
                          {step.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[0.94rem] leading-relaxed text-ink-2">{step.text}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-3 py-1 text-[11px] font-semibold text-ink-2"
                      >
                        <FileCheck2 className="size-3 text-brand" aria-hidden />
                        {tag}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── 2. Phòng học thử: Sân khấu Điện ảnh Trung tâm ──────────────────────────── */

export function DemoSection() {
  const pills = [
    "Bảng phấn xanh rừng ngọc tự viết theo ý giảng",
    "Giọng đọc Adam trầm ấm ngay trên trình duyệt",
    "Đổi nhanh giữa Thầy Minh và Cô My",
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
            Trải nghiệm trực tiếp sự đồng bộ giữa giọng đọc Neural, chữ viết bảng phấn, phụ đề tô
            sáng từng từ và cử chỉ của giáo viên.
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

/* ──────────────────────────── 3. Hệ sinh thái Bento Tương phản Sáng – Vũ trụ ──────────────────────────── */

const WAVE_BARS = [42, 78, 56, 98, 68, 86, 48, 94, 62, 82, 50, 90, 66, 44];

export function FeaturesSection() {
  const phases = ["Mở đầu", "Giảng giải", "Ví dụ", "Hỏi nhanh", "Tóm tắt"];

  return (
    <section id="tinh-nang" className="relative scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">Tính năng cốt lõi</span>
          <h2 className="mt-4 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            Mọi công cụ để{" "}
            <span className="italic hero-gradient-text">hiểu sâu và nhớ bền.</span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-ink-2">
            Kết hợp phương pháp sư phạm 5 bước, giọng đọc AI truyền cảm và khoa học ghi nhớ ngắt
            quãng trong một giao diện giàu cảm hứng.
          </p>
        </Reveal>

        <div className="mt-11 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {/* Thẻ Vũ trụ nổi bật (5 cột): Giọng đọc Adam 24 kHz */}
          <Reveal className="flex lg:col-span-5" delay={0}>
            <article className="bento-cosmic flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8ef0d4]">
                    <Waves className="size-3.5" aria-hidden />
                    Âm thanh phòng thu
                  </span>
                  <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#fbd37a]">
                    Mặc định
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-[1.45rem] font-semibold leading-snug text-white">
                  Giọng đọc Adam trầm ấm ngay trên thiết bị
                </h3>
                <p className="mt-2.5 text-[0.93rem] leading-relaxed text-[#d4cff7]">
                  Tinh chỉnh DSP âm sắc trầm dày và nhịp nghỉ lấy hơi tự nhiên ngay trên mô hình
                  Kokoro Neural miễn phí; đồng thời tích hợp sẵn giọng Adam gốc của ElevenLabs (cả
                  gói Free) và Azure Speech.
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#c5bff0]">
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <AudioLines className="size-3.5 text-[#8ef0d4]" aria-hidden />
                    Adam Baritone · 24 kHz
                  </span>
                  <span className="text-[#8ef0d4]">Không cần API key</span>
                </div>
                <div className="mt-3 flex h-10 items-end justify-between gap-1.5" aria-hidden>
                  {WAVE_BARS.map((h, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-full bg-gradient-to-t from-[#7c5cff] via-[#38bdf8] to-[#5eead4]"
                      style={{
                        height: `${h}%`,
                        animation: `husc-soundbar ${0.9 + (idx % 4) * 0.18}s ease-in-out ${idx * 0.07}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </article>
          </Reveal>

          {/* Bento 2 (7 cột): Lộ trình 5 bước đối chiếu từng trang */}
          <Reveal className="flex lg:col-span-7" delay={80}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="tile-vibrant tile-violet flex size-11 shrink-0 items-center justify-center rounded-2xl">
                      <ListOrdered className="size-5.5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-serif text-[1.3rem] font-semibold leading-snug text-ink">
                        Kịch bản giảng 5 bước bám sát từng trang
                      </h3>
                      <p className="text-xs font-medium text-muted">
                        Không tóm tắt qua loa · Không bịa ngoài tài liệu
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-[11px] font-bold text-success">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    Đối chiếu trang 98%
                  </span>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Mỗi bài học dẫn dắt từ câu hỏi khơi gợi tò mò, bóc tách khái niệm, lấy ví dụ gần
                  gũi đến câu hỏi phản xạ và bản đúc kết cuối bài — mọi ý đều kèm số trang gốc.
                </p>
              </div>

              <ol className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {phases.map((phase, i) => (
                  <li
                    key={phase}
                    className="flex flex-col rounded-2xl border border-line bg-surface-2/90 p-3 transition hover:-translate-y-0.5 hover:border-brand/45"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-ink">
                      {i + 1}
                    </span>
                    <span className="mt-2.5 text-xs font-semibold text-ink">{phase}</span>
                  </li>
                ))}
              </ol>
            </SpotlightCard>
          </Reveal>

          {/* Bento 3 (7 cột): Kiểm tra & Ôn tập 1 · 3 · 7 ngày */}
          <Reveal className="flex lg:col-span-7" delay={140}>
            <SpotlightCard
              as="article"
              tone="cream"
              className="flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="tile-vibrant tile-amber flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <Repeat className="size-5.5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-serif text-[1.28rem] font-semibold leading-snug text-ink">
                      Kiểm tra phản xạ &amp; Chu kỳ nhớ lâu 1 · 3 · 7 ngày
                    </h3>
                    <p className="text-xs font-medium text-accent-ink/80">
                      Đánh bại đường cong lãng quên Ebbinghaus
                    </p>
                  </div>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Làm ngay 3 câu trắc nghiệm có lời giải cặn kẽ sau khi nghe giảng. Câu nào nhầm sẽ
                  được tự động đưa vào hàng đợi nhắc ôn sau 1 ngày, 3 ngày và 7 ngày cho đến khi
                  thuộc hẳn.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {[
                  { d: "Sau 1 ngày", sub: "Gợi nhớ lần 1", pctText: "Giữ 80% ý" },
                  { d: "Sau 3 ngày", sub: "Củng cố liên kết", pctText: "Giữ 92% ý" },
                  { d: "Sau 7 ngày", sub: "Trí nhớ dài hạn", pctText: "Thuộc vững" },
                ].map((stage) => (
                  <div
                    key={stage.d}
                    className="rounded-2xl border border-accent/25 bg-surface/90 p-3 text-center shadow-sm"
                  >
                    <span className="font-serif text-base font-bold text-ink sm:text-lg">
                      {stage.d}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">{stage.sub}</span>
                    <span className="mt-2 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-bold text-accent-ink">
                      {stage.pctText}
                    </span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 4 (5 cột): Hỏi đáp AI bám tài liệu */}
          <Reveal className="flex lg:col-span-5" delay={200}>
            <SpotlightCard
              as="article"
              tone="violet"
              className="flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="tile-vibrant tile-rose flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <MessageCircleQuestion className="size-5.5" aria-hidden />
                  </span>
                  <h3 className="font-serif text-[1.26rem] font-semibold leading-snug text-ink">
                    Giơ tay hỏi bài ngay tại lớp
                  </h3>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Chưa hiểu khái niệm nào, gõ câu hỏi ngay bên dưới bảng phấn. Thầy cô giải đáp bám
                  sát tài liệu của bạn kèm số trang kiểm chứng.
                </p>
              </div>

              <div className="mt-5 space-y-2.5 text-xs">
                <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 font-medium text-primary-ink shadow-sm">
                  Vì sao màng sinh chất gọi là khảm động ạ?
                </div>
                <div className="w-fit max-w-[95%] rounded-2xl rounded-bl-sm border border-line bg-surface px-3.5 py-2.5 leading-relaxed text-ink-2 shadow-sm">
                  <span className="font-semibold text-brand">Theo tài liệu (trang 5):</span> Vì các
                  phân tử protein xen kẽ và di chuyển linh hoạt trong lớp kép phospholipid…
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 5 (6 cột): 3 mức độ thích ứng */}
          <Reveal className="flex lg:col-span-6" delay={240}>
            <SpotlightCard
              as="article"
              tone="mint"
              className="flex w-full flex-col justify-between rounded-[28px] p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="tile-vibrant tile-teal flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <SlidersHorizontal className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-serif text-[1.18rem] font-semibold text-ink">
                    Ba độ sâu bài giảng linh hoạt
                  </h3>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-2">
                    Đổi tức thì giữa <strong>Dễ hơn</strong> khi mới nhập môn,{" "}
                    <strong>Bình thường</strong> cho buổi học chuẩn và <strong>Sâu hơn</strong> khi
                    ôn thi nâng cao.
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-surface/90 p-1.5 text-center text-xs font-semibold">
                <span className="rounded-xl py-2 text-muted">Dễ hơn</span>
                <span className="rounded-xl bg-primary py-2 text-primary-ink shadow-sm">
                  Bình thường
                </span>
                <span className="rounded-xl py-2 text-muted">Sâu hơn</span>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 6 (6 cột): Ghi chú theo câu & Sao lưu riêng tư */}
          <Reveal className="flex lg:col-span-6" delay={300}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[28px] p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="tile-vibrant tile-sky flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <StickyNote className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-serif text-[1.18rem] font-semibold text-ink">
                    Phím tắt thông minh &amp; Sao lưu JSON
                  </h3>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-2">
                    Dùng <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold">Space</kbd>{" "}
                    phát/dừng, <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold">R</kbd>{" "}
                    nghe lại, <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold">N</kbd>{" "}
                    ghi chú nhanh và xuất toàn bộ hồ sơ học tập về máy.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-surface-2/85 px-3.5 py-2.5 text-xs">
                <span className="font-medium text-ink-2">
                  Lưu trữ cục bộ riêng tư trên thiết bị
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
                  <Download className="size-3.5" aria-hidden />
                  Xuất JSON
                </span>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
