import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Dna,
  Gauge,
  Github,
  Gift,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Reveal, SpotlightCard } from "@/components/motion";
import { Teacher } from "@/components/teacher";
import { APK_URL, REPO_URL } from "@/lib/site-links";

/* ──────────────────────────── Thư viện mẫu ──────────────────────────── */

const SAMPLES = [
  {
    subject: "Sinh học · Lớp 10",
    chapter: "Chương: Thế giới sống",
    title: "Tế bào: Đơn vị cơ bản của sự sống",
    tags: ["Sinh học 10", "3 bài giảng", "6 trang"],
    items: [
      "Khái quát về tế bào và học thuyết tế bào",
      "So sánh tế bào nhân sơ và tế bào nhân thực",
      "Màng sinh chất và các hình thức vận chuyển qua màng",
    ],
    band: "bg-gradient-to-br from-[#0b3f6b] via-[#0e5a94] to-[#2b8fd0] text-[#f6fbff]",
    chip: "text-[#ffe3b0] border-white/20 bg-white/10",
    hand: "text-[#f8cc70]",
    icon: Dna,
    dot: "bg-brand-soft text-brand",
  },
  {
    subject: "Vật lý · Lớp 10",
    chapter: "Chương: Động học chất điểm",
    title: "Chuyển động thẳng đều",
    tags: ["Vật lý 10", "Bài giảng 5 bước", "4 trang"],
    items: [
      "Định nghĩa chuyển động thẳng đều và công thức v = s / t",
      "Phương trình chuyển động và đồ thị toạ độ – thời gian",
      "Các dạng bài tập: tính vận tốc, tìm chỗ gặp nhau, đọc đồ thị",
    ],
    band: "bg-gradient-to-br from-[#713815] via-[#a86222] to-[#dda03c] text-[#fffaf0]",
    chip: "text-[#fff0d4] border-white/25 bg-white/12",
    hand: "text-[#ffe0a8]",
    icon: Gauge,
    dot: "bg-accent-soft text-accent-hover",
  },
] as const;

export function SampleLibrarySection() {
  return (
    <section
      id="thu-vien-mau"
      className="relative scroll-mt-24 border-y border-line/80 bg-surface/45 py-16 backdrop-blur-[2px] sm:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="section-eyebrow">Thư viện mẫu</span>
            <h2 className="mt-4 font-serif text-[2.05rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.6rem]">
              Học thử ngay với hai khóa{" "}
              <span className="italic text-brand">biên soạn sẵn.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-2">
              Tặng kèm ngay sau khảo sát 30 giây — nghe giọng giảng mẫu và làm bài kiểm tra trước
              khi tải tài liệu riêng của bạn.
            </p>
          </div>
          <Link
            href="/thu-vien"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-surface px-4.5 py-2.5 text-sm font-semibold text-ink-2 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
          >
            Mở thư viện
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </Reveal>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {SAMPLES.map((sample, idx) => (
            <Reveal key={sample.title} delay={idx * 110} variant="up" className="flex">
              <SpotlightCard className="group flex w-full flex-col overflow-hidden rounded-[28px] transition-transform duration-300 hover:-translate-y-1.5">
                <Link href="/thu-vien" className="flex flex-1 flex-col">
                  <div
                    className={`relative min-h-[196px] overflow-hidden p-5 sm:min-h-[212px] sm:p-6 ${sample.band}`}
                  >
                    <sample.icon
                      className="pointer-events-none absolute -bottom-6 -right-4 size-38 text-white/12 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                      aria-hidden
                    />
                    <div className="relative flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${sample.chip}`}
                      >
                        {sample.subject}
                      </span>
                      <span className="rounded-full bg-black/22 px-2.5 py-1 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
                        Tài liệu mẫu
                      </span>
                    </div>
                    <div className="relative mt-6">
                      <p className={`font-hand text-lg ${sample.hand}`}>{sample.chapter}</p>
                      <h3 className="mt-1 max-w-[19ch] font-serif text-[1.55rem] font-semibold leading-[1.15] tracking-[-0.01em] sm:text-[1.78rem]">
                        {sample.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-ink-2">
                      {sample.tags.map((t) => (
                        <span key={t} className="rounded-full bg-surface-2 px-2.5 py-1">
                          {t}
                        </span>
                      ))}
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {sample.items.map((t) => (
                        <li
                          key={t}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-2"
                        >
                          <span
                            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${sample.dot}`}
                          >
                            <Check className="size-3" strokeWidth={3} aria-hidden />
                          </span>
                          {t}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                        <Gift className="size-3.5 text-accent-hover" aria-hidden />
                        Tặng sẵn trong thư viện
                      </span>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
                        Vào học thử
                        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-ink shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                          <ArrowRight className="size-4" aria-hidden />
                        </span>
                      </span>
                    </div>
                  </div>
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Câu hỏi thường gặp ──────────────────────────── */

const FAQS = [
  {
    q: "Có cần tạo tài khoản hay đăng nhập không?",
    a: "Không. Hồ sơ học tập lưu ngay trên trình duyệt hoặc thiết bị của em. Em sửa thông tin hoặc xuất tệp sao lưu JSON bất cứ lúc nào trong Cài đặt.",
  },
  {
    q: "Giọng đọc trầm ấm kiểu Adam hoạt động như thế nào?",
    a: "EduFlow tích hợp sẵn chế độ âm sắc Adam trầm ấm ngay trên bộ giọng Neural chạy cục bộ (Kokoro-Vietnamese Lite, miễn phí, không cần khoá API). Nếu có khoá riêng, em cũng có thể bật giọng Adam gốc của ElevenLabs (hỗ trợ cả gói Free) hoặc Azure Speech chỉ bằng 1 chạm.",
  },
  {
    q: "Tài liệu của em được lưu ở đâu?",
    a: "Ngay trên máy em (IndexedDB / bộ nhớ cục bộ), đảm bảo riêng tư. Khi bận hoặc mất mạng, EduFlow vẫn đọc bài và phân tích trực tiếp trên thiết bị.",
  },
  {
    q: "Bài giảng có bịa kiến thức ngoài tài liệu không?",
    a: "Không. Mọi câu giảng đều bám nội dung và trích rõ số trang gốc; những chỗ thầy cô lấy thêm ví dụ đời sống luôn gắn nhãn “Ví dụ minh hoạ”.",
  },
  {
    q: "Có ứng dụng cho điện thoại Android không?",
    a: "Có. Em tải tệp APK chính thức từ mục Releases trên trang chủ để học mượt trên điện thoại Android 7.0 trở lên.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 py-16 sm:py-22">
      <div className="mx-auto grid max-w-6xl gap-9 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14 lg:px-8">
        <Reveal>
          <span className="section-eyebrow">Câu hỏi thường gặp</span>
          <h2 className="mt-4 font-serif text-[2.05rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink sm:text-[2.55rem]">
            Mọi điều em cần biết <span className="italic text-brand">trước khi vào lớp.</span>
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-ink-2">
            Ngắn gọn, minh bạch và sẵn sàng học ngay. Trong lúc học, em vẫn có thể hỏi trực tiếp
            thầy cô ở từng bài giảng.
          </p>
          <SpotlightCard className="mt-6 inline-flex items-center gap-3.5 rounded-2xl p-4">
            <span className="tile-vibrant tile-teal flex size-10 shrink-0 items-center justify-center rounded-xl">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div className="text-sm">
              <p className="font-semibold text-ink">Không tài khoản · Không thu phí</p>
              <p className="mt-0.5 text-xs text-muted">
                Nhận tệp PDF, DOCX, PPTX, TXT tới 20 MB (150 trang).
              </p>
            </div>
          </SpotlightCard>
        </Reveal>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <Reveal key={item.q} delay={idx * 65} variant="up">
              <details className="glass-card group rounded-2xl px-5 py-4 transition hover:border-brand/30 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[0.98rem] font-semibold leading-snug text-ink [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-2 transition duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-primary-ink">
                    <Plus className="size-4" aria-hidden />
                  </span>
                </summary>
                <p className="anim-fade-in mt-3 pr-2 text-sm leading-relaxed text-ink-2 sm:pr-8">
                  {item.a}
                </p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Lời mời cuối trang ──────────────────────────── */

export function FinalCta() {
  return (
    <section className="pb-16 pt-2 sm:pb-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="scale">
          <div className="cta-vibrant rounded-[32px] px-6 py-11 sm:px-11 sm:py-13 lg:px-14">
            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">
                <Sparkles className="size-3.5" aria-hidden />
                Sẵn sàng học thông minh hơn
              </span>
              <h2 className="mt-4 font-serif text-[2.05rem] font-semibold leading-[1.12] tracking-[-0.02em] text-white sm:text-[2.6rem]">
                Biến tài liệu tiếp theo thành{" "}
                <span className="italic text-[#ffe1a6]">lộ trình của riêng em.</span>
              </h2>
              <p className="mt-3.5 max-w-lg text-[0.98rem] leading-relaxed text-[#eef6ff]">
                Chỉ mất 30 giây chọn lớp học và mục tiêu mỗi ngày — không đăng nhập, có sẵn giọng
                đọc Adam trầm ấm cùng 2 tài liệu mẫu để bắt đầu ngay.
              </p>
              <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/bat-dau"
                  className="group inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-white px-6.5 text-base font-bold text-[#0a4a9e] shadow-[0_18px_36px_-16px_rgba(0,0,0,0.55)] transition hover:-translate-y-0.5 hover:bg-[#f4f9ff] active:scale-[0.98]"
                >
                  Bắt đầu khảo sát 30 giây
                  <ArrowRight
                    className="size-5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden
                  />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-sm text-[#e7f2ff]">
                  Đã có hồ sơ?
                  <Link
                    href="/thu-vien"
                    className="font-semibold text-white underline decoration-white/45 underline-offset-4 transition hover:decoration-white"
                  >
                    Vào thư viện ngay
                  </Link>
                </span>
              </div>
            </div>

            <Teacher
              decorative
              speaking={false}
              gesture="wave"
              className="pointer-events-none absolute -bottom-2 right-6 z-10 hidden h-[92%] w-auto drop-shadow-[0_22px_28px_rgba(0,20,60,0.38)] lg:block"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ──────────────────────────── Chân trang ──────────────────────────── */

const FOOTER_COLS: {
  title: string;
  links: { label: string; href: string; icon?: typeof Smartphone }[];
}[] = [
  {
    title: "Không gian học",
    links: [
      { label: "Thư viện tài liệu", href: "/thu-vien" },
      { label: "Ôn tập hôm nay", href: "/on-tap" },
      { label: "Tiến độ học tập", href: "/tien-do" },
      { label: "Cài đặt & giọng đọc", href: "/cai-dat" },
    ],
  },
  {
    title: "Khám phá",
    links: [
      { label: "Cách hoạt động", href: "/#cach-hoat-dong" },
      { label: "Nghe giảng thử", href: "/#xem-thu" },
      { label: "Hệ tính năng Bento", href: "/#tinh-nang" },
      { label: "Câu hỏi thường gặp", href: "/#faq" },
    ],
  },
  {
    title: "Ứng dụng & Mã nguồn",
    links: [
      { label: "Tải app Android (APK)", href: APK_URL, icon: Smartphone },
      { label: "Mã nguồn GitHub", href: REPO_URL, icon: Github },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="glass-surface border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-2">
              Biến tài liệu dài thành lộ trình học tập sống động — có thầy cô giảng bằng giọng tự
              nhiên, kèm bảng phấn và lịch ôn ngắt quãng.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["PDF", "DOCX", "PPTX", "TXT"].map((f) => (
                <span
                  key={f}
                  className="rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] font-bold tracking-wide text-ink-2"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => {
                  const Icon = link.icon;
                  const external = /^https?:\/\//.test(link.href);
                  const className =
                    "inline-flex items-start gap-1.5 text-left text-sm text-ink-2 transition hover:text-brand";
                  return (
                    <li key={link.label}>
                      {external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={className}
                        >
                          {Icon ? <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden /> : null}
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={className}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© 2027 EduFlow • Học hiểu cốt lõi, nhớ bền dài lâu.</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-brand" aria-hidden />
            Dữ liệu lưu riêng tư trên máy • Không cần tài khoản
          </p>
        </div>
      </div>
    </footer>
  );
}
