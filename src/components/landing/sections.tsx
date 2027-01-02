import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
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

/* ──────────────────────────── Tiêu đề mục ──────────────────────────── */

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal
      className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}
      variant="up"
    >
      <span className="section-eyebrow">{eyebrow}</span>
      <h2 className="mt-4 font-serif text-[2.05rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.6rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3.5 text-base leading-relaxed text-ink-2">{description}</p>
      ) : null}
    </Reveal>
  );
}

/* ──────────────────────────── Cách hoạt động (Visual Pipeline) ──────────────────────────── */

export function HowItWorks() {
  const steps: {
    n: string;
    icon: LucideIcon;
    title: string;
    text: string;
    tone: string;
    preview: React.ReactNode;
  }[] = [
    {
      n: "01",
      icon: UploadCloud,
      title: "Thả tài liệu vào",
      text: "Hỗ trợ PDF, DOCX, PPTX và TXT. EduFlow bóc tách nội dung theo từng trang rõ ràng.",
      tone: "tile-vibrant tile-amber",
      preview: (
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5">
          {["PDF", "DOCX", "PPTX", "TXT"].map((ext) => (
            <span
              key={ext}
              className="rounded-lg border border-line bg-surface-2 px-2 py-1 text-[10.5px] font-bold tracking-wide text-ink-2"
            >
              {ext}
            </span>
          ))}
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-brand">
            <FileCheck2 className="size-3.5" aria-hidden />
            Giữ số trang
          </span>
        </div>
      ),
    },
    {
      n: "02",
      icon: Sparkles,
      title: "Tự động lên bài giảng 5 bước",
      text: "Chia chương dài thành các bài học ngắn gồm mở đầu, giảng giải, ví dụ, hỏi nhanh và tóm tắt.",
      tone: "tile-vibrant tile-violet",
      preview: (
        <div className="mt-4 flex items-center justify-between gap-1 border-t border-line/70 pt-3.5">
          {["Mở đầu", "Giảng", "Ví dụ", "Hỏi", "Tóm tắt"].map((label, idx) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 rounded-full bg-brand-soft/80 px-2 py-1 text-[10px] font-semibold text-brand"
            >
              <span className="font-bold">{idx + 1}.</span>
              {label}
            </span>
          ))}
        </div>
      ),
    },
    {
      n: "03",
      icon: BookOpen,
      title: "Nghe giọng Adam & nhớ lâu",
      text: "Thầy Minh và Cô My đứng bảng giảng bằng giọng tự nhiên, chấm kiểm tra và nhắc ôn 1 · 3 · 7 ngày.",
      tone: "tile-vibrant tile-teal",
      preview: (
        <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3.5 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-brand">
            <Waves className="size-3.5" aria-hidden />
            Giọng Adam trầm ấm
          </span>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-accent-ink">
            Ôn 1 · 3 · 7 ngày
          </span>
        </div>
      ),
    },
  ];

  return (
    <section id="cach-hoat-dong" className="relative scroll-mt-24 py-16 sm:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Cách hoạt động"
          title={
            <>
              Ba bước, một{" "}
              <span className="italic hero-gradient-text">lộ trình liền mạch.</span>
            </>
          }
          description="Không phải đọc hàng chục trang chữ khô khan — đưa tài liệu vào là có ngay lớp học tương tác."
        />

        <div className="relative mt-11">
          {/* Đường nối mạch lộ trình trên màn hình lớn */}
          <div
            className="pointer-events-none absolute left-[16%] right-[16%] top-11 hidden h-px border-t border-dashed border-brand/30 md:block"
            aria-hidden
          />

          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.n} as="li" delay={index * 100} variant="up" className="flex">
                <SpotlightCard className="group flex w-full flex-col rounded-[28px] p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex size-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${step.tone}`}
                    >
                      <step.icon className="size-5.5" aria-hidden />
                    </span>
                    <span className="font-serif text-2xl font-bold italic text-brand/25 transition-colors group-hover:text-brand/55">
                      {step.n}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-[1.28rem] font-semibold leading-snug tracking-[-0.01em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[0.94rem] leading-relaxed text-ink-2">
                    {step.text}
                  </p>
                  {step.preview}
                </SpotlightCard>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Xem thầy giảng thử ──────────────────────────── */

export function DemoSection() {
  const highlights = [
    {
      title: "Bảng phấn động theo từng ý",
      desc: "Tự viết tiêu đề, sơ đồ ý chính và tách bạch rõ phần ví dụ minh hoạ.",
    },
    {
      title: "Giọng đọc Adam trầm ấm trên máy",
      desc: "Chạy bằng mô hình Neural ngay trên trình duyệt — không mất phí, không cần khoá API.",
    },
    {
      title: "Phụ đề karaoke khớp từng từ",
      desc: "Tô sáng theo đúng tiến độ giọng giảng, kết hợp cử chỉ tay và ánh mắt thầy cô.",
    },
  ];

  return (
    <section
      id="xem-thu"
      className="relative scroll-mt-24 border-y border-line/80 bg-surface/45 py-16 backdrop-blur-[2px] sm:py-22"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="orb orb-d -right-24 bottom-0 size-72 opacity-25" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12 lg:px-8">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Trải nghiệm trực tiếp"
            title={
              <>
                Giảng đến đâu,{" "}
                <span className="italic text-brand">bảng phấn sáng đến đó.</span>
              </>
            }
            description="Bấm Phát ngay bên cạnh để nghe thử Thầy Minh hoặc Cô My giảng bài mẫu ngay trên trình duyệt của bạn."
          />

          <div className="mt-6 space-y-3">
            {highlights.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 80} variant="up">
                <div className="glass-chip flex items-start gap-3 rounded-2xl border border-line/85 p-3.5 transition hover:border-brand/35">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{item.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={240} className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/thu-vien"
              className="btn-vibrant group inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold active:scale-[0.98]"
            >
              <span className="relative z-10">Vào lớp học thật</span>
              <ArrowRight
                className="relative z-10 size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <span className="text-xs font-medium text-muted">
              Tặng sẵn 2 khóa học mẫu để thử ngay.
            </span>
          </Reveal>
        </div>

        <Reveal variant="scale" delay={100} className="relative">
          <div
            className="pointer-events-none absolute -inset-3 -z-10 rounded-[34px] bg-gradient-to-br from-primary/18 via-transparent to-accent/18 blur-xl"
            aria-hidden
          />
          <TeacherDemo />
        </Reveal>
      </div>
    </section>
  );
}

/* ──────────────────────────── Tính năng (Asymmetric Bento Grid) ──────────────────────────── */

const WAVE_BARS = [38, 72, 54, 96, 66, 84, 45, 92, 60, 78, 48, 88, 64, 42];

export function FeaturesSection() {
  const phases = ["Mở đầu", "Giảng giải", "Ví dụ", "Hỏi nhanh", "Tóm tắt"];

  return (
    <section id="tinh-nang" className="relative scroll-mt-24 py-16 sm:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Hệ sinh thái học tập"
          title={
            <>
              Thiết kế tinh gọn để{" "}
              <span className="italic hero-gradient-text">hiểu sâu, nhớ bền.</span>
            </>
          }
          description="Mọi công cụ cần thiết cho một buổi tự học hiệu quả được gói gọn trong một bố cục Bento trực quan."
        />

        <div className="mt-11 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {/* Bento 1 (7 cột): Lộ trình 5 bước */}
          <Reveal className="flex lg:col-span-7" delay={0}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="tile-vibrant tile-sky flex size-11 shrink-0 items-center justify-center rounded-2xl">
                      <ListOrdered className="size-5.5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-serif text-[1.28rem] font-semibold leading-snug text-ink">
                        Lộ trình 5 bước đối chiếu từng trang
                      </h3>
                      <p className="text-xs font-medium text-muted">
                        Dẫn dắt tự nhiên như tiết học trực tiếp
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-[11px] font-bold text-success">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    Đối chiếu tài liệu 98%
                  </span>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Mỗi bài học luôn đi từ câu hỏi gợi mở, giải thích ý cốt lõi, ví dụ gần gũi, dừng
                  lại suy nghĩ rồi tóm tắt trọng tâm — câu nào cũng gắn rõ số trang tài liệu gốc.
                </p>
              </div>

              <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {phases.map((phase, i) => (
                  <li
                    key={phase}
                    className="flex flex-col rounded-2xl border border-line bg-surface-2/85 p-3 transition hover:border-brand/40"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-ink">
                      {i + 1}
                    </span>
                    <span className="mt-2 text-xs font-semibold text-ink">{phase}</span>
                  </li>
                ))}
              </ol>
            </SpotlightCard>
          </Reveal>

          {/* Bento 2 (5 cột): Giọng đọc Adam trầm ấm */}
          <Reveal className="flex lg:col-span-5" delay={80}>
            <SpotlightCard
              as="article"
              tone="mint"
              className="flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="tile-vibrant tile-violet flex size-11 shrink-0 items-center justify-center rounded-2xl">
                    <AudioLines className="size-5.5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-serif text-[1.26rem] font-semibold leading-snug text-ink">
                      Giọng đọc Adam trầm ấm
                    </h3>
                    <p className="text-xs font-medium text-brand">
                      Neural trên máy &amp; ElevenLabs / Azure
                    </p>
                  </div>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Âm sắc trầm dày, ngắt nghỉ tự nhiên ngay trên thiết bị mà không cần khoá API; hỗ
                  trợ kết nối giọng Adam gốc của ElevenLabs (kể cả gói Free) và Azure Speech.
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-brand/20 bg-surface/85 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-brand">
                  <span>Phổ âm giọng Adam · 24 kHz</span>
                  <span>Mặc định</span>
                </div>
                <div className="mt-2.5 flex h-9 items-end justify-between gap-1.5" aria-hidden>
                  {WAVE_BARS.map((h, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-full bg-gradient-to-t from-primary to-brand/60"
                      style={{
                        height: `${h}%`,
                        animation: `husc-soundbar ${0.9 + (idx % 4) * 0.18}s ease-in-out ${idx * 0.07}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 3 (5 cột): Hỏi đáp AI bám tài liệu */}
          <Reveal className="flex lg:col-span-5" delay={140}>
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
                    Hỏi đáp AI không bịa ngoài sách
                  </h3>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Chưa rõ đoạn nào, gõ hỏi ngay bên dưới bảng phấn. Thầy cô giải thích dựa trên
                  chính tài liệu của bạn và chỉ rõ trang tham chiếu.
                </p>
              </div>

              <div className="mt-5 space-y-2.5 text-xs">
                <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 font-medium text-primary-ink shadow-sm">
                  Tế bào nhân sơ khác nhân thực chỗ nào ạ?
                </div>
                <div className="w-fit max-w-[95%] rounded-2xl rounded-bl-sm border border-line bg-surface px-3.5 py-2.5 leading-relaxed text-ink-2 shadow-sm">
                  <span className="font-semibold text-brand">Theo tài liệu (trang 3):</span> Tế bào
                  nhân sơ chưa có màng nhân bao bọc vật chất di truyền…
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 4 (7 cột): Kiểm tra & Ôn tập 1 · 3 · 7 ngày */}
          <Reveal className="flex lg:col-span-7" delay={200}>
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
                      Kiểm tra tức thì &amp; Lịch ôn ngắt quãng 1 · 3 · 7 ngày
                    </h3>
                    <p className="text-xs font-medium text-accent-ink/80">
                      Chuyển kiến thức từ trí nhớ ngắn hạn sang dài hạn
                    </p>
                  </div>
                </div>
                <p className="mt-3.5 text-[0.94rem] leading-relaxed text-ink-2">
                  Sau mỗi bài giảng là 3 câu trắc nghiệm có giải thích chi tiết từng đáp án. Những
                  câu làm sai tự động được xếp lịch nhắc ôn lại vào ngày thứ 1, thứ 3 và thứ 7.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {[
                  { d: "Ngày 1", sub: "Củng cố lần đầu", pctText: "75% nhớ" },
                  { d: "Ngày 3", sub: "Nhắc trước khi quên", pctText: "90% nhớ" },
                  { d: "Ngày 7", sub: "Ghi nhớ bền vững", pctText: "Thuộc bài" },
                ].map((stage) => (
                  <div
                    key={stage.d}
                    className="rounded-2xl border border-accent/25 bg-surface/90 p-3 text-center shadow-sm"
                  >
                    <span className="font-serif text-lg font-bold text-ink">{stage.d}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{stage.sub}</span>
                    <span className="mt-2 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-ink">
                      {stage.pctText}
                    </span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Bento 5 (6 cột): 3 mức độ thích ứng */}
          <Reveal className="flex lg:col-span-6" delay={240}>
            <SpotlightCard
              as="article"
              className="flex w-full flex-col justify-between rounded-[28px] p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="tile-vibrant tile-teal flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <SlidersHorizontal className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-serif text-[1.18rem] font-semibold text-ink">
                    Ba mức độ vừa sức người học
                  </h3>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-2">
                    Chuyển linh hoạt giữa <strong>Dễ hơn</strong> khi mới làm quen,{" "}
                    <strong>Bình thường</strong> để nắm trọn ý và <strong>Sâu hơn</strong> khi cần
                    đào sâu liên hệ.
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-surface-2 p-1.5 text-center text-xs font-semibold">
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
                    Ghi chú gắn từng câu &amp; Sao lưu JSON
                  </h3>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-2">
                    Bấm phím <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold">N</kbd>{" "}
                    để lưu ghi chú ngay tại câu thầy cô đang giảng; xuất toàn bộ dữ liệu học tập về
                    máy bất cứ lúc nào.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-surface-2/80 px-3.5 py-2.5 text-xs">
                <span className="font-medium text-ink-2">
                  Dữ liệu lưu cục bộ an toàn trên trình duyệt
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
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
