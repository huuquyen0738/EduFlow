import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Github,
  Layers,
  PlayCircle,
  Repeat,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { SpotlightCard } from "@/components/motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { IntroGate } from "@/components/landing/intro-gate";
import { LandingDock } from "@/components/landing/landing-dock";
import { HeroVisual } from "@/components/landing/hero-visual";
import { DemoSection, FeaturesSection, HowItWorks } from "@/components/landing/sections";
import { FaqSection, FinalCta, LandingFooter, SampleLibrarySection } from "@/components/landing/lower";
import { APK_URL, REPO_URL } from "@/lib/site-links";

const HERO_METRICS = [
  {
    icon: Layers,
    value: "5 bước",
    label: "Lộ trình bài giảng bám trang",
    tone: "tile-vibrant tile-sky",
  },
  {
    icon: AudioLines,
    value: "Giọng Adam",
    label: "Trầm ấm tự nhiên ngay trên máy",
    tone: "tile-vibrant tile-violet",
  },
  {
    icon: Repeat,
    value: "1 · 3 · 7",
    label: "Chu kỳ ôn tập nhớ dài lâu",
    tone: "tile-vibrant tile-amber",
  },
  {
    icon: ShieldCheck,
    value: "100% riêng tư",
    label: "Miễn phí · Không cần đăng nhập",
    tone: "tile-vibrant tile-teal",
  },
] as const;

export default function LandingPage() {
  return (
    <>
      <IntroGate />
      <div className="landing-canvas paper-texture flex min-h-dvh flex-col pb-24 lg:pb-0">
        {/* ───────── Thanh điều hướng nổi cao cấp ───────── */}
        <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
          <div className="glass-surface relative mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 rounded-full border border-line/85 px-4 shadow-[0_14px_34px_-18px_rgba(11,62,118,0.2)] sm:px-5">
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
                <span className="relative z-10">Vào học</span>
                <ArrowRight className="relative z-10 size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* ───────── Hero ───────── */}
          <section className="relative overflow-hidden">
            <div className="bg-grid-pattern pointer-events-none absolute inset-0" aria-hidden />
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
              <span className="orb orb-a -left-24 top-8 size-80 opacity-45" />
              <span className="orb orb-b -right-20 top-2 size-80 opacity-40" />
            </div>

            <div className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-9 sm:px-6 sm:pb-16 sm:pt-13 lg:px-8 lg:pb-20 lg:pt-15">
              <div className="grid items-center gap-10 lg:grid-cols-[1.03fr_0.97fr] lg:gap-10">
                <div>
                  <div className="anim-fade-up inline-flex items-center gap-2.5 rounded-full border border-brand/20 bg-surface/85 px-3.5 py-1.5 text-xs font-semibold text-brand shadow-sm backdrop-blur">
                    <span className="live-dot" aria-hidden />
                    <span>Giọng đọc Adam trầm ấm · Học hiểu theo lộ trình</span>
                  </div>

                  <h1
                    className="anim-fade-up mt-5 font-serif text-[2.45rem] font-semibold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3.35rem] lg:text-[3.7rem]"
                    style={{ animationDelay: "70ms" }}
                  >
                    Tài liệu dài dòng,
                    <br />
                    hoá thành{" "}
                    <span className="brush-underline italic hero-gradient-text">
                      bài giảng sống động.
                    </span>
                  </h1>

                  <p
                    className="anim-fade-up mt-5 max-w-xl text-base leading-relaxed text-ink-2 sm:text-[1.07rem]"
                    style={{ animationDelay: "140ms" }}
                  >
                    Thả tệp PDF, DOCX, PPTX hoặc TXT vào — EduFlow tự soạn bài giảng 5 bước có thầy
                    cô đứng bảng giảng bằng chất giọng Adam trầm ấm tự nhiên, kèm kiểm tra nhanh và
                    lịch ôn 1 · 3 · 7 ngày.
                  </p>

                  <div
                    className="anim-fade-up mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
                    style={{ animationDelay: "210ms" }}
                  >
                    <Link
                      href="/thu-vien"
                      className="btn-vibrant group inline-flex h-13 items-center justify-center gap-2.5 rounded-2xl px-6.5 text-base font-semibold active:scale-[0.98]"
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
                      className="glass-chip group inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-line-strong/70 bg-surface/85 px-6 text-base font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface"
                    >
                      <PlayCircle
                        className="size-5 text-brand transition-transform duration-300 group-hover:scale-110"
                        aria-hidden
                      />
                      Nghe giảng thử
                    </a>
                  </div>

                  <div
                    className="anim-fade-up mt-6 flex flex-wrap items-center gap-2"
                    style={{ animationDelay: "280ms" }}
                  >
                    <a
                      href={APK_URL}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3.5 text-[12.5px] font-semibold text-ink-2 transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                    >
                      <Smartphone className="size-3.5 text-brand" aria-hidden />
                      Tải ứng dụng Android (APK)
                    </a>
                    <a
                      href={REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3.5 text-[12.5px] font-semibold text-ink-2 transition hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                    >
                      <Github className="size-3.5" aria-hidden />
                      Mã nguồn mở GitHub
                    </a>
                  </div>
                </div>

                <div className="anim-fade-up relative" style={{ animationDelay: "140ms" }}>
                  <HeroVisual />
                </div>
              </div>

              {/* ───────── Dải chỉ số Bento nổi bật ───────── */}
              <div
                className="anim-fade-up mt-10 grid grid-cols-2 gap-3 sm:mt-12 lg:grid-cols-4 lg:gap-4"
                style={{ animationDelay: "320ms" }}
              >
                {HERO_METRICS.map((item) => (
                  <SpotlightCard
                    key={item.value}
                    className="flex items-center gap-3.5 rounded-2xl p-3.5 sm:p-4"
                  >
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                    >
                      <item.icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-base font-bold leading-tight text-ink sm:text-[1.08rem]">
                        {item.value}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-muted sm:text-xs">
                        {item.label}
                      </p>
                    </div>
                  </SpotlightCard>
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
    </>
  );
}
