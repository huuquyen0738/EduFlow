import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpenCheck,
  FileCheck2,
  Github,
  Layers,
  MessageCircleQuestion,
  PlayCircle,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { AuroraBackdrop } from "@/components/aurora-backdrop";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LandingDock } from "@/components/landing/landing-dock";
import { HeroVisual } from "@/components/landing/hero-visual";
import { DemoSection, FeaturesSection, HowItWorks } from "@/components/landing/sections";
import { FaqSection, FinalCta, LandingFooter, SampleLibrarySection } from "@/components/landing/lower";
import { APK_URL, REPO_URL } from "@/lib/site-links";

const MARQUEE_ITEMS = [
  { icon: AudioLines, text: "Bảng giọng AI Minh Sơn · Oanh · Adam tự nhiên" },
  { icon: MessageCircleQuestion, text: "Chế độ Hỏi đáp AI kép: Gia sư & Bám tài liệu" },
  { icon: Layers, text: "Lộ trình bài giảng 5 bước mạch lạc" },
  { icon: FileCheck2, text: "Đọc mượt PDF · DOCX · PPTX · TXT" },
  { icon: BookOpenCheck, text: "Đối chiếu chính xác từng trang tài liệu" },
  { icon: Repeat, text: "Nhắc ôn ngắt quãng 1 · 3 · 7 ngày" },
  { icon: ShieldCheck, text: "Miễn phí 100% · Lưu riêng tư không cần tài khoản" },
] as const;

export default function LandingPage() {
  return (
    <div className="landing-canvas paper-texture relative flex min-h-dvh flex-col pb-24 lg:pb-0">
      <AuroraBackdrop variant="landing" />

        {/* ───────── Thanh điều hướng pha lê nổi trên đỉnh ───────── */}
        <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
          <div className="glass-surface relative mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 rounded-full border border-line/85 px-4 shadow-[0_16px_38px_-18px_rgba(38,24,108,0.24)] sm:px-5">
            <Logo />
            <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
              <LandingDock variant="bar" />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/thu-vien"
                className="btn-vibrant inline-flex h-10 items-center gap-1.5 rounded-full px-4.5 text-sm font-semibold active:scale-[0.97] sm:px-5"
              >
                <span className="relative z-10">Vào lớp học</span>
                <ArrowRight className="relative z-10 size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* ───────── Hero Sân khấu Điện ảnh Căn giữa (Centered Theater Hero) ───────── */}
          <section className="relative overflow-hidden pb-10 pt-10 sm:pb-14 sm:pt-14 lg:pt-16">
            <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              {/* Khối tiêu đề trung tâm */}
              <div className="mx-auto max-w-3xl text-center">
                <div className="anim-fade-up inline-flex items-center gap-2.5 rounded-full border border-brand/25 bg-surface/85 px-4 py-1.5 text-xs font-semibold text-brand shadow-sm backdrop-blur">
                  <span className="live-dot" aria-hidden />
                  <span>Không gian học tập AI · Giọng giảng Minh Sơn · Oanh · Adam tự nhiên</span>
                </div>

                <h1
                  className="anim-fade-up mt-6 font-serif text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3.55rem] lg:text-[4.15rem]"
                  style={{ animationDelay: "70ms" }}
                >
                  Biến mọi tài liệu dài
                  <br />
                  thành{" "}
                  <span className="brush-underline italic hero-gradient-text">
                    lớp học có hồn.
                  </span>
                </h1>

                <p
                  className="anim-fade-up mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-[1.08rem]"
                  style={{ animationDelay: "140ms" }}
                >
                  Chỉ cần thả tệp PDF, DOCX, PPTX hoặc TXT — EduFlow tự động biên soạn bài giảng 5
                  bước có thầy cô viết bảng phấn, giảng bài tự nhiên, hỗ trợ hỏi đáp AI chuyên sâu
                  và nhắc ôn đúng chu kỳ 1 · 3 · 7 ngày.
                </p>

                {/* Cụm nút CTA căn giữa */}
                <div
                  className="anim-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
                  style={{ animationDelay: "210ms" }}
                >
                  <Link
                    href="/thu-vien"
                    className="btn-vibrant group inline-flex h-13 w-full items-center justify-center gap-2.5 rounded-full px-7 text-base font-semibold active:scale-[0.98] sm:w-auto"
                  >
                    <Sparkles className="relative z-10 size-4.5" aria-hidden />
                    <span className="relative z-10">Bắt đầu học miễn phí</span>
                    <ArrowRight
                      className="relative z-10 size-4.5 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </Link>
                  <a
                    href="#xem-thu"
                    className="glass-chip group inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border border-line-strong/75 bg-surface/85 px-6.5 text-base font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface sm:w-auto"
                  >
                    <PlayCircle
                      className="size-5 text-brand transition-transform duration-300 group-hover:scale-110"
                      aria-hidden
                    />
                    Nghe giảng thử ngay
                  </a>
                </div>

                {/* Nút tải APK & Mã nguồn gọn gàng */}
                <div
                  className="anim-fade-up mt-5 flex flex-wrap items-center justify-center gap-2.5"
                  style={{ animationDelay: "270ms" }}
                >
                  <a
                    href={APK_URL}
                    className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-line bg-surface/75 px-3.5 text-xs font-semibold text-ink-2 transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                  >
                    <Smartphone className="size-3.5 text-brand" aria-hidden />
                    Ứng dụng Android (APK)
                  </a>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-line bg-surface/75 px-3.5 text-xs font-semibold text-ink-2 transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                  >
                    <Github className="size-3.5" aria-hidden />
                    Mã nguồn mở GitHub
                  </a>
                </div>
              </div>

              {/* Sân khấu Studio Toàn cảnh 3 cột ngay dưới tiêu đề */}
              <div className="anim-fade-up mt-10 sm:mt-13" style={{ animationDelay: "220ms" }}>
                <HeroVisual />
              </div>
            </div>

            {/* ───────── Băng chuyền tính năng vô tận (Infinite Marquee) ───────── */}
            <div className="marquee-mask mx-auto mt-12 max-w-6xl py-2 sm:mt-14">
              <div className="marquee-track gap-3">
                {[0, 1].map((loop) => (
                  <div
                    key={loop}
                    className="flex shrink-0 items-center gap-3 pr-3"
                    aria-hidden={loop === 1 ? "true" : undefined}
                  >
                    {MARQUEE_ITEMS.map((item) => (
                      <span
                        key={`${loop}-${item.text}`}
                        className="glass-chip inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-2 shadow-sm"
                      >
                        <item.icon className="size-3.5 text-brand" aria-hidden />
                        {item.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <HowItWorks />
          <DemoSection />
          <FeaturesSection />
          <SampleLibrarySection />
          <FaqSection />
          <FinalCta />
        </main>

        <LandingFooter />

        {/* ───────── Dock nổi trên mobile / tablet ───────── */}
        <div className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:hidden">
          <div className="w-full max-w-[440px]">
            <LandingDock variant="dock" />
          </div>
        </div>
    </div>
  );
}
