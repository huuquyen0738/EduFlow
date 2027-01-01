import Link from "next/link";
import { ArrowRight, Github, PlayCircle, Smartphone } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { IntroGate } from "@/components/landing/intro-gate";
import { LandingDock } from "@/components/landing/landing-dock";
import { HeroVisual } from "@/components/landing/hero-visual";
import { DemoSection, FeaturesSection, HowItWorks } from "@/components/landing/sections";
import { FaqSection, FinalCta, LandingFooter, SampleLibrarySection } from "@/components/landing/lower";
import { APP_TAGLINE } from "@/lib/constants";
import { APK_URL, REPO_URL } from "@/lib/site-links";

export default function LandingPage() {
  return (
    <>
      <IntroGate />
      <div className="landing-canvas paper-texture flex min-h-dvh flex-col pb-24 lg:pb-0">
        {/* ───────── Thanh điều hướng kính mờ tối giản ───────── */}
        <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
          <div className="glass-surface relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-2xl border border-line/80 px-3.5 sm:px-5">
            <Logo />
            <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block">
              <LandingDock variant="bar" />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/thu-vien"
                className="btn-vibrant inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition active:scale-[0.98] sm:px-5"
              >
                Vào học
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {/* ───────── Hero ───────── */}
          <section className="relative overflow-hidden">
            <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:px-8 lg:pb-20 lg:pt-16">
              <div className="anim-fade-up">
                <span className="hero-tag">
                  <span className="hero-tag-dot" aria-hidden />
                  {APP_TAGLINE}
                </span>
                <h1 className="mt-5 font-serif text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[3.2rem] lg:text-[3.5rem]">
                  Tài liệu dài,
                  <br />
                  hoá thành{" "}
                  <span className="brush-underline italic hero-gradient-text">lộ trình ngắn.</span>
                </h1>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-2 sm:text-[1.05rem]">
                  Biến PDF, DOCX, PPTX hay TXT thành bài giảng 5 bước có thầy cô giảng bằng giọng
                  đọc tự nhiên, kèm bảng phấn, kiểm tra và lịch ôn 1 · 3 · 7 ngày.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/thu-vien"
                    className="btn-vibrant group inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 text-[0.98rem] font-semibold transition active:scale-[0.98]"
                  >
                    Bắt đầu học miễn phí
                    <ArrowRight
                      className="size-4.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                  <a
                    href="#xem-thu"
                    className="glass-chip inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface/80 px-6 text-[0.98rem] font-semibold text-ink transition hover:border-brand/40 hover:bg-surface"
                  >
                    <PlayCircle className="size-4.5 text-brand" aria-hidden />
                    Xem giảng thử
                  </a>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
                  <span>Miễn phí · Không cần đăng nhập · Giọng tự nhiên trên máy</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={APK_URL}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface/75 px-3.5 text-[12.5px] font-medium text-ink-2 transition hover:border-brand/35 hover:text-brand"
                  >
                    <Smartphone className="size-3.5 text-brand" aria-hidden />
                    Tải app Android (APK)
                  </a>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface/75 px-3.5 text-[12.5px] font-medium text-ink-2 transition hover:border-brand/35 hover:text-brand"
                  >
                    <Github className="size-3.5" aria-hidden />
                    Mã nguồn GitHub
                  </a>
                </div>
              </div>

              <div className="anim-fade-up relative" style={{ animationDelay: "120ms" }}>
                <HeroVisual />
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
