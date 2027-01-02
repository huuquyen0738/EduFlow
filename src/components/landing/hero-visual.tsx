import { AudioLines, CalendarClock, FileText, ListChecks, Sparkles } from "lucide-react";
import { Blackboard } from "@/components/blackboard";
import { Teacher } from "@/components/teacher";
import type { BoardNote } from "@/lib/types";

const HERO_BOARD: BoardNote = {
  kind: "point",
  title: "Tế bào là gì?",
  subtitle: "Ý 1 / 3",
  badge: "Từ tài liệu",
  lines: ["Đơn vị cấu trúc và chức năng cơ bản của mọi sinh vật."],
  chips: ["tế bào", "sự sống"],
};

/** Cụm hình minh hoạ lớp học 3D nhiều lớp ở Hero trang chủ. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[610px] px-2 pb-11 pt-6 sm:px-5 sm:pb-12 sm:pt-8">
      {/* Vầng sáng nền tạo chiều sâu sân khấu */}
      <div
        className="pointer-events-none absolute inset-x-8 inset-y-10 -z-10 rounded-[40px] bg-gradient-to-tr from-primary/20 via-brand/10 to-accent/20 blur-2xl"
        aria-hidden
      />

      {/* Tờ tài liệu gốc phía sau + tia quét AI */}
      <div className="absolute -left-1 top-0 z-0 hidden w-[178px] -rotate-[7deg] overflow-hidden rounded-2xl border border-line bg-surface p-3.5 shadow-[0_22px_44px_-20px_rgb(var(--shadow)/0.38)] transition-transform duration-500 hover:-rotate-[4deg] sm:block lg:-left-5">
        <div
          className="anim-scan-beam pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-primary/0 via-primary/18 to-primary/0"
          aria-hidden
        />
        <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-terra">
          <span className="inline-flex items-center gap-1">
            <FileText className="size-3.5" aria-hidden />
            Tài liệu gốc
          </span>
          <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[9px] text-brand">AI</span>
        </div>
        <div className="mt-2.5 space-y-1.5" aria-hidden>
          <div className="h-2 w-4/5 rounded-full bg-ink/20" />
          <div className="h-1.5 w-full rounded-full bg-line-strong/75" />
          <div className="h-1.5 w-11/12 rounded-full bg-line-strong/75" />
          <div className="h-1.5 w-3/4 rounded-full bg-primary/35" />
          <div className="mt-2 h-2 w-3/5 rounded-full bg-ink/20" />
          <div className="h-1.5 w-full rounded-full bg-line-strong/75" />
          <div className="h-1.5 w-5/6 rounded-full bg-line-strong/75" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="rounded bg-terra-soft px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-terra">
            PDF
          </span>
          <span className="text-[10px] font-medium text-muted">Trang 2 / 12</span>
        </div>
      </div>

      {/* Khung sân khấu lớp học chính */}
      <div className="glass-panel relative z-10 mx-auto mt-8 w-[98%] rounded-[30px] p-2.5 shadow-[0_32px_72px_-28px_rgba(11,62,118,0.38)] sm:mt-10 sm:p-3.5">
        <div className="flex items-center justify-between gap-2 px-2 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-terra/75" />
              <span className="size-2.5 rounded-full bg-accent/85" />
              <span className="size-2.5 rounded-full bg-success/75" />
            </span>
            <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-brand-soft/85 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
              <Sparkles className="size-3" aria-hidden />
              Thầy Minh · Giọng Adam
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[10.5px] font-semibold text-brand">
            <AudioLines className="size-3" aria-hidden />
            <span className="flex h-3 items-end gap-[2.5px]" aria-hidden>
              <i
                className="block w-[2.5px] rounded-full bg-current"
                style={{ height: "55%", animation: "husc-soundbar .7s ease-in-out infinite" }}
              />
              <i
                className="block w-[2.5px] rounded-full bg-current"
                style={{ height: "100%", animation: "husc-soundbar .7s ease-in-out .12s infinite" }}
              />
              <i
                className="block w-[2.5px] rounded-full bg-current"
                style={{ height: "75%", animation: "husc-soundbar .7s ease-in-out .24s infinite" }}
              />
              <i
                className="block w-[2.5px] rounded-full bg-current"
                style={{ height: "45%", animation: "husc-soundbar .7s ease-in-out .06s infinite" }}
              />
            </span>
          </div>
        </div>

        <div className="wall-surface relative overflow-hidden rounded-[22px] border border-line/70">
          <div className="relative px-3 pt-4 sm:px-4 sm:pt-5">
            <div className="relative z-10 mr-[21%]">
              <Blackboard note={HERO_BOARD} noteKey="hero" page={2} compact />
            </div>
            <Teacher
              decorative
              speaking
              gesture="point"
              className="pointer-events-none absolute bottom-0 right-0 z-20 h-[82%] w-auto drop-shadow-[0_18px_20px_rgba(0,0,0,0.26)] sm:h-[88%]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-transparent to-black/15"
              aria-hidden
            />
          </div>
          <div className="relative z-30 mt-3 border-t border-white/10 bg-[#072640]/95 px-4 py-3.5 backdrop-blur sm:px-5">
            <div className="mb-1 flex items-center justify-between text-[10.5px] font-semibold text-chalk-muted">
              <span className="text-chalk-accent">Bước 2/5 · Giải thích trọng tâm</span>
              <span>Đối chiếu trang 2</span>
            </div>
            <p className="text-[0.9rem] font-medium leading-relaxed text-chalk sm:text-[0.95rem]">
              Câu trả lời nằm ở{" "}
              <span className="rounded-[5px] bg-chalk-accent px-1.5 py-0.5 font-semibold text-[#2b1b04] shadow-sm">
                tế bào
              </span>{" "}
              — đơn vị nhỏ nhất còn giữ được đầy đủ các đặc tính của sự sống.
            </p>
          </div>
        </div>
      </div>

      {/* Huy hiệu nổi tương tác */}
      <div className="glass-card anim-float absolute right-0 top-0 z-20 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 shadow-lg sm:-right-2 sm:px-3.5">
        <span className="tile-vibrant tile-sky flex size-9 shrink-0 items-center justify-center rounded-xl">
          <ListChecks className="size-4.5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-bold text-ink sm:text-[13px]">3 câu kiểm tra ngay</p>
          <p className="text-[10px] text-muted sm:text-[11px]">Chấm &amp; giải thích tức thì</p>
        </div>
      </div>

      <div className="glass-card anim-float-slow absolute bottom-0 left-0 z-20 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 shadow-lg sm:bottom-1 sm:left-0 sm:px-3.5">
        <span className="tile-vibrant tile-amber flex size-9 shrink-0 items-center justify-center rounded-xl">
          <CalendarClock className="size-4.5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-bold text-ink sm:text-[13px]">Nhắc ôn 1 · 3 · 7 ngày</p>
          <p className="text-[10px] text-muted sm:text-[11px]">Chống quên theo khoa học</p>
        </div>
      </div>
    </div>
  );
}
