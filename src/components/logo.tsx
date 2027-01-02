import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-9 shrink-0", className)}
      role="img"
      aria-label="EduFlow"
    >
      <defs>
        <linearGradient id="eduflow-logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6d4aff" />
          <stop offset="55%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="12" fill="url(#eduflow-logo-bg)" />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="11.5"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.32"
      />
      {/* Cuốn sách mở */}
      <path
        d="M9 26.2c3.9-1.7 7.6-1.7 11 0V13.4c-3.4-1.7-7.1-1.7-11 0v12.8Z"
        fill="#ffffff"
      />
      <path
        d="M31 26.2c-3.9-1.7-7.6-1.7-11 0V13.4c3.4-1.7 7.1-1.7 11 0v12.8Z"
        fill="#e0e7ff"
      />
      <path d="M20 13.4v12.8" stroke="#4338ca" strokeOpacity="0.4" strokeWidth="1.3" />
      <path
        d="M12.2 17.2c1.8-.5 3.5-.5 5.2-.1M12.2 20.4c1.8-.5 3.5-.5 5.2-.1M22.6 17.1c1.7-.4 3.4-.4 5.2.1M22.6 20.3c1.7-.4 3.4-.4 5.2.1"
        stroke="#4f46e5"
        strokeOpacity="0.5"
        strokeWidth="1.25"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tia sáng cực quang */}
      <path
        d="M29.6 6.4l1.15 2.55 2.55 1.15-2.55 1.15-1.15 2.55-1.15-2.55-2.55-1.15 2.55-1.15 1.15-2.55Z"
        fill="#fbbf24"
      />
      <circle cx="10.4" cy="10.2" r="1.4" fill="#5eead4" fillOpacity="0.9" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
  subtitle,
}: {
  className?: string;
  href?: string;
  subtitle?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-xl", className)}
      aria-label="EduFlow — về trang chủ"
    >
      <LogoMark className="shadow-[0_8px_18px_-6px_rgba(91,70,245,0.55)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.32rem] font-semibold tracking-[-0.02em] text-ink">
          Edu<span className="font-medium italic text-brand">Flow</span>
        </span>
        {subtitle ? (
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
