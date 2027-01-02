"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Library, MessageCircleQuestion, Plus, RotateCcw, Settings } from "lucide-react";
import { AuroraBackdrop } from "@/components/aurora-backdrop";
import { Logo } from "@/components/logo";
import { LiquidDock, type LiquidDockItem } from "@/components/liquid-dock";
import { ThemeToggle } from "@/components/theme-toggle";
import { UploadDialog } from "@/components/upload-dialog";
import { apiGet, onDueRefresh, onOpenUpload } from "@/lib/client";
import { docHref } from "@/lib/paths";
import type { TodayReviewsDTO, UserPublic } from "@/lib/types";
import { cn, initialsOf } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Library;
  match: (path: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/thu-vien",
    label: "Thư viện",
    icon: Library,
    match: (p) =>
      p.startsWith("/thu-vien") ||
      p.startsWith("/tai-lieu") ||
      p.startsWith("/bai-hoc") ||
      p.startsWith("/kiem-tra"),
  },
  {
    href: "/hoi-dap",
    label: "Hỏi đáp AI",
    icon: MessageCircleQuestion,
    match: (p) => p.startsWith("/hoi-dap"),
  },
  {
    href: "/on-tap",
    label: "Ôn tập",
    icon: RotateCcw,
    match: (p) => p.startsWith("/on-tap"),
  },
  {
    href: "/tien-do",
    label: "Tiến độ",
    icon: BarChart3,
    match: (p) => p.startsWith("/tien-do"),
  },
  {
    href: "/cai-dat",
    label: "Cài đặt",
    icon: Settings,
    match: (p) => p.startsWith("/cai-dat"),
  },
];

function shortFirstName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1] || name;
}

/**
 * Khung ứng dụng phong cách Studio nổi trung tâm:
 * - Thanh điều hướng kính nổi phía trên (tích hợp LiquidDock ở giữa trên desktop)
 * - Không gian học tập đối xứng toàn cảnh trên nền cực quang AuroraBackdrop
 * - Thanh LiquidDock nổi dưới đáy trên điện thoại / máy tính bảng.
 */
export function AppShell({
  user,
  initialDue,
  maxFileMb,
  children,
}: {
  user: UserPublic;
  initialDue: number;
  maxFileMb: number;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [due, setDue] = useState(initialDue);
  const [uploadOpen, setUploadOpen] = useState(false);

  const refreshDue = useCallback(async () => {
    try {
      const data = await apiGet<TodayReviewsDTO>("/api/reviews/today");
      setDue(data.totalDue);
    } catch {
      /* bỏ qua lỗi mạng khi cập nhật huy hiệu */
    }
  }, []);

  const [prevInitialDue, setPrevInitialDue] = useState(initialDue);
  if (prevInitialDue !== initialDue) {
    setPrevInitialDue(initialDue);
    setDue(initialDue);
  }

  useEffect(() => {
    const offUpload = onOpenUpload(() => setUploadOpen(true));
    const offDue = onDueRefresh(() => {
      void refreshDue();
    });
    return () => {
      offUpload();
      offDue();
    };
  }, [refreshDue]);

  const handleUploaded = useCallback(
    (docId: string) => {
      setUploadOpen(false);
      router.push(docHref(docId));
      router.refresh();
    },
    [router],
  );

  const dockItems: LiquidDockItem[] = NAV_ITEMS.map((item) => {
    const badge = item.href === "/on-tap" && due > 0 ? (due > 9 ? "9+" : due) : null;
    return {
      id: item.href,
      href: item.href,
      label: item.label,
      ariaLabel:
        item.href === "/on-tap" && due > 0 ? `${item.label}, ${due} câu cần ôn` : item.label,
      icon: item.icon,
      badge,
    };
  });

  const activeDockIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.match(pathname)),
  );

  return (
    <div className="paper-texture relative min-h-dvh">
      <AuroraBackdrop variant="app" />

      {/* ───────── Thanh Studio điều hướng nổi trên đỉnh ───────── */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="glass-surface relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 rounded-full border border-line/85 px-3.5 shadow-[0_18px_40px_-20px_rgba(38,24,108,0.24)] sm:px-5">
          <Logo href="/thu-vien" />

          {/* LiquidDock trượt giữa 5 phân hệ học tập trên Desktop */}
          <div className="hidden lg:block xl:absolute xl:left-1/2 xl:top-1/2 xl:-translate-x-1/2 xl:-translate-y-1/2">
            <LiquidDock
              items={dockItems}
              activeIndex={activeDockIndex}
              variant="bar"
              ariaLabel="Điều hướng chính"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="btn-vibrant group inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-semibold active:scale-[0.97] sm:px-4 sm:text-sm"
            >
              <Plus
                className="relative z-10 size-4 transition-transform duration-300 group-hover:rotate-90"
                aria-hidden
              />
              <span className="relative z-10 hidden sm:inline">Tải tài liệu</span>
            </button>

            <ThemeToggle className="size-9 sm:size-10" />

            <Link
              href="/cai-dat"
              aria-label={`Hồ sơ của ${user.name}`}
              className={cn(
                "flex items-center gap-2 rounded-full border py-1 pl-1 pr-1 transition sm:pr-3",
                pathname.startsWith("/cai-dat")
                  ? "border-brand/45 bg-brand-soft"
                  : "border-line bg-surface/85 hover:border-brand/35 hover:bg-surface",
              )}
            >
              <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#0d9488] font-serif text-xs font-bold text-white shadow-sm">
                {initialsOf(user.name)}
                <span
                  className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface bg-success"
                  aria-hidden
                />
              </span>
              <span className="hidden max-w-[96px] truncate text-xs font-semibold text-ink sm:inline lg:hidden xl:inline">
                {shortFirstName(user.name)}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* ───────── Không gian nội dung đối xứng toàn cảnh ───────── */}
      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-14 lg:pt-8">
        <div key={pathname} className="anim-page">
          {children}
        </div>
      </main>

      {/* ───────── Bottom dock (mobile / tablet) ───────── */}
      <div className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:hidden">
        <div className="w-full max-w-[460px]">
          <LiquidDock
            items={dockItems}
            activeIndex={activeDockIndex}
            variant="dock"
            ariaLabel="Điều hướng nhanh"
          />
        </div>
      </div>

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={handleUploaded}
        maxFileMb={maxFileMb}
      />
    </div>
  );
}
