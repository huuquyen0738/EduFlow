import {
  Atom,
  BookOpen,
  Dna,
  FlaskConical,
  Gauge,
  Globe,
  Landmark,
  Languages,
  type LucideIcon,
} from "lucide-react";
import type { FileType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CoverVariant {
  bg: string;
  ink: string;
  accent: string;
  Icon: LucideIcon;
  label: string;
}

const COVERS: CoverVariant[] = [
  {
    bg: "linear-gradient(135deg, #27176e 0%, #4f39d6 55%, #7f63ff 100%)",
    ink: "#f7f5ff",
    accent: "#fbd37a",
    Icon: Dna,
    label: "Khoa học tự nhiên",
  },
  {
    bg: "linear-gradient(135deg, #0b3f39 0%, #0e6f63 55%, #18b8a4 100%)",
    ink: "#f2fffc",
    accent: "#fde293",
    Icon: Gauge,
    label: "Vật lý & Kỹ thuật",
  },
  {
    bg: "linear-gradient(135deg, #1b2766 0%, #2c49a8 55%, #3898ec 100%)",
    ink: "#f5f9ff",
    accent: "#ffd98e",
    Icon: Atom,
    label: "Khoa học & Công nghệ",
  },
  {
    bg: "linear-gradient(135deg, #5e1a48 0%, #99296e 55%, #db5895 100%)",
    ink: "#fff5fa",
    accent: "#ffe0a6",
    Icon: BookOpen,
    label: "Ngữ văn & Nhân văn",
  },
  {
    bg: "linear-gradient(135deg, #5e3012 0%, #a35418 55%, #df8f2e 100%)",
    ink: "#fffaf2",
    accent: "#ffe8b3",
    Icon: Globe,
    label: "Kinh tế & Xã hội",
  },
  {
    bg: "linear-gradient(135deg, #35195e 0%, #5e2ca5 55%, #9d56e8 100%)",
    ink: "#faf5ff",
    accent: "#99f6e4",
    Icon: FlaskConical,
    label: "Nghiên cứu & Thí nghiệm",
  },
];

const EXTRA_ICONS: LucideIcon[] = [Landmark, Languages];

export const FILE_TYPE_LABEL: Record<FileType, string> = {
  pdf: "PDF",
  docx: "DOCX",
  pptx: "PPTX",
  txt: "TXT",
};

/** Bìa minh hoạ cho tài liệu (6 biến thể màu + biểu tượng theo chủ đề). */
export function DocCover({
  coverIndex,
  fileType,
  className,
  showLabel = true,
  compact = false,
}: {
  coverIndex: number;
  fileType: FileType;
  className?: string;
  showLabel?: boolean;
  compact?: boolean;
}) {
  const v = COVERS[Math.abs(coverIndex) % COVERS.length];
  const Icon = v.Icon ?? EXTRA_ICONS[coverIndex % EXTRA_ICONS.length];
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ background: v.bg, color: v.ink }}
      aria-hidden
    >
      {/* Vòng tròn trang trí */}
      <svg
        className={cn("pointer-events-none absolute", compact ? "-right-6 -top-6 size-24 opacity-20" : "-right-10 -top-12 size-48 opacity-[0.14]")}
        viewBox="0 0 200 200"
        fill="none"
      >
        <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="2" strokeDasharray="3 8" />
        <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="36" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <svg
        className={cn("pointer-events-none absolute opacity-[0.07]", compact ? "-bottom-8 -left-8 size-24" : "-bottom-10 -left-8 size-40")}
        viewBox="0 0 200 200"
        fill="currentColor"
      >
        <circle cx="20" cy="20" r="3" />
        <circle cx="50" cy="20" r="3" />
        <circle cx="80" cy="20" r="3" />
        <circle cx="20" cy="50" r="3" />
        <circle cx="50" cy="50" r="3" />
        <circle cx="80" cy="50" r="3" />
        <circle cx="20" cy="80" r="3" />
        <circle cx="50" cy="80" r="3" />
        <circle cx="80" cy="80" r="3" />
      </svg>
      <Icon
        className={cn(
          "absolute opacity-20",
          compact ? "bottom-2 right-2 size-9" : "bottom-3 right-4 size-28",
        )}
        strokeWidth={1.4}
      />
      {!compact ? (
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span
            className="rounded-md px-2 py-1 text-[11px] font-extrabold tracking-wider"
            style={{ background: v.accent, color: "#2b1a04" }}
          >
            {FILE_TYPE_LABEL[fileType]}
          </span>
          {showLabel ? (
            <span
              className="rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm"
              style={{ background: "rgba(255,255,255,.14)" }}
            >
              {v.label}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function coverLabel(coverIndex: number): string {
  return COVERS[Math.abs(coverIndex) % COVERS.length].label;
}
