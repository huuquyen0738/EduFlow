import {
  AudioLines,
  CalendarClock,
  Check,
  FileText,
  ListChecks,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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

const OUTLINE_STEPS = [
  { label: "Mở đầu gợi mở", done: true, active: false },
  { label: "Giải thích cốt lõi", done: false, active: true },
  { label: "Ví dụ minh hoạ", done: false, active: false },
  { label: "Hỏi nhanh tư duy", done: false, active: false },
  { label: "Tóm tắt ghi nhớ", done: false, active: false },
] as const;

/**
 * Khung Studio toàn cảnh (Panoramic Widescreen Command Center) ở trung tâm Hero:
 * - Cột trái: Tài liệu gốc đang quét AI + Tiến trình 5 bước
 * - Chính giữa: Bảng phấn xanh rừng ngọc + Thầy Minh + Phụ đề karaoke
 * - Cột phải: Thẻ kiểm tra nhanh + Lịch ôn ngắt quãng 1 · 3 · 7 ngày.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Vầng hào quang cực quang phía dưới khung Studio */}
      <div
        className="pointer-events-none absolute -inset-x-4 -inset-y-3 -z-10 rounded-[40px] bg-gradient-to-r from-primary/25 via-[#14b8a6]/20 to-[#ec4899]/22 blur-2xl"
        aria-hidden
      />

      <div className="glass-panel overflow-hidden rounded-[30px] border border-line-strong/70 p-2.5 shadow-[0_36px_84px_-30px_rgba(38,24,108,0.42)] sm:rounded-[34px] sm:p-4">
        {/* Thanh cửa sổ Studio */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-terra/80" />
              <span className="size-2.5 rounded-full bg-accent/85" />
              <span className="size-2.5 rounded-full bg-success/80" />
            </span>
            <span className="ml-1.5 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-0.5 text-[11px] font-semibold text-brand">
              <Sparkles className="size-3" aria-hidden />
              Phòng học Studio · Sinh học 10
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-[10.5px] font-bold text-success sm:inline-flex">
              <ShieldCheck className="size-3" aria-hidden />
              Đối chiếu trang 2
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-brand">
              <AudioLines className="size-3.5" aria-hidden />
              <span>Adam · 24 kHz</span>
              <span className="ml-0.5 flex h-3 items-end gap-[2px]" aria-hidden>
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
              </span>
            </span>
          </div>
        </div>

        {/* Lưới 3 vùng bên trong Studio */}
        <div className="grid gap-3 lg:grid-cols-[205px_1fr_210px]">
          {/* Cột trái: Tài liệu gốc + Lộ trình 5 bước */}
          <div className="hidden flex-col justify-between gap-3 rounded-[22px] border border-line bg-surface-2/75 p-3.5 lg:flex">
            <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-3">
              <div
                className="anim-scan-beam pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-primary/0 via-primary/20 to-primary/0"
                aria-hidden
              />
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-brand">
                <span className="inline-flex items-center gap-1">
                  <FileText className="size-3" aria-hidden />
                  Sinh_hoc_10.pdf
                </span>
                <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[9px]">12 tr.</span>
              </div>
              <div className="mt-2.5 space-y-1.5" aria-hidden>
                <div className="h-1.5 w-4/5 rounded-full bg-ink/20" />
                <div className="h-1.5 w-full rounded-full bg-line-strong/80" />
                <div className="h-1.5 w-10/12 rounded-full bg-primary/40" />
                <div className="h-1.5 w-3/4 rounded-full bg-line-strong/80" />
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Lộ trình 5 bước
              </p>
              {OUTLINE_STEPS.map((st, idx) => (
                <div
                  key={st.label}
                  className={
                    st.active
                      ? "flex items-center gap-2 rounded-xl bg-primary px-2.5 py-1.5 text-[11.5px] font-semibold text-primary-ink shadow-sm"
                      : "flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium text-ink-2"
                  }
                >
                  <span
                    className={
                      st.active
                        ? "flex size-4 items-center justify-center rounded-full bg-white/25 text-[9.5px] font-bold"
                        : st.done
                          ? "flex size-4 items-center justify-center rounded-full bg-success-soft text-success"
                          : "flex size-4 items-center justify-center rounded-full bg-surface text-[9.5px] font-bold text-muted"
                    }
                  >
                    {st.done ? <Check className="size-2.5" strokeWidth={3} /> : idx + 1}
                  </span>
                  <span className="truncate">{st.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trung tâm: Sân khấu Bảng phấn + Giáo viên */}
          <div className="wall-surface relative overflow-hidden rounded-[22px] border border-line/80">
            <div className="relative px-3 pt-4 sm:px-5 sm:pt-5">
              <div className="relative z-10 mr-[21%]">
                <Blackboard note={HERO_BOARD} noteKey="hero" page={2} compact />
              </div>
              <Teacher
                decorative
                speaking
                gesture="point"
                className="pointer-events-none absolute bottom-0 right-0 z-20 h-[82%] w-auto drop-shadow-[0_18px_20px_rgba(0,0,0,0.28)] sm:h-[88%]"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-transparent to-black/15"
                aria-hidden
              />
            </div>
            <div className="relative z-30 mt-3 border-t border-white/10 bg-[#082420]/95 px-4 py-3.5 backdrop-blur sm:px-5">
              <p className="text-[0.9rem] font-medium leading-relaxed text-chalk sm:text-[0.95rem]">
                Câu trả lời nằm ở{" "}
                <span className="rounded-[5px] bg-chalk-accent px-1.5 py-0.5 font-semibold text-[#2b1b04]">
                  tế bào
                </span>{" "}
                — đơn vị nhỏ nhất còn giữ được đầy đủ các đặc tính của sự sống.
              </p>
            </div>
          </div>

          {/* Cột phải: Kiểm tra tức thì & Chu kỳ nhớ lâu */}
          <div className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-col lg:justify-between lg:gap-3">
            <div className="flex flex-col justify-between rounded-[20px] border border-line bg-surface-2/80 p-3.5">
              <div className="flex items-center gap-2">
                <span className="tile-vibrant tile-violet flex size-8 shrink-0 items-center justify-center rounded-xl">
                  <ListChecks className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">Kiểm tra 3 câu</p>
                  <p className="text-[10px] text-muted">Sau mỗi bài giảng</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success-soft/75 px-2.5 py-1.5 font-semibold text-success">
                  <span className="truncate">A. Đơn vị sự sống</span>
                  <Check className="size-3.5 shrink-0" aria-hidden />
                </div>
                <div className="hidden rounded-lg border border-line bg-surface px-2.5 py-1.5 text-muted lg:block">
                  B. Phân tử vô cơ
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[20px] border border-line bg-surface-2/80 p-3.5">
              <div className="flex items-center gap-2">
                <span className="tile-vibrant tile-teal flex size-8 shrink-0 items-center justify-center rounded-xl">
                  <CalendarClock className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">Ôn ngắt quãng</p>
                  <p className="text-[10px] text-muted">Nhắc đúng điểm rơi</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1 text-center">
                {["1N", "3N", "7N"].map((d, i) => (
                  <span
                    key={d}
                    className={
                      i === 0
                        ? "rounded-lg bg-primary py-1.5 text-[11px] font-bold text-primary-ink"
                        : "rounded-lg border border-line bg-surface py-1.5 text-[11px] font-bold text-ink-2"
                    }
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
