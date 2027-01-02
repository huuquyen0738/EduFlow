"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "scale" | "left" | "right";
type RevealTag = "div" | "section" | "article" | "li" | "header";

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, () => void>();

function getRevealObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observedCallbacks.get(entry.target);
            observedCallbacks.delete(entry.target);
            sharedObserver?.unobserve(entry.target);
            cb?.();
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
    );
  }
  return sharedObserver;
}

function isReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Hiệu ứng xuất hiện mượt khi cuộn trang tới (IntersectionObserver dùng chung,
 * không gây re-render React và luôn hiển thị sẵn trong HTML tĩnh / SSR).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
  as = "div",
  style,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
  as?: RevealTag;
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLElement>, "style">) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || isReducedMotion()) return;

    const rect = el.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (alreadyInView) {
      el.dataset.reveal = "visible";
      return;
    }

    const observer = getRevealObserver();
    if (!observer) return;

    el.dataset.reveal = "hidden";
    observedCallbacks.set(el, () => {
      el.dataset.reveal = "visible";
    });
    observer.observe(el);

    return () => {
      observedCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  const Tag = as;
  const mergedStyle = {
    ...style,
    ...(delay > 0 ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : {}),
  };

  return (
    <Tag
      ref={ref as never}
      data-reveal-variant={variant}
      className={cn("reveal-item", className)}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </Tag>
  );
}

type SpotlightTag = "div" | "article" | "section" | "li";

/**
 * Thẻ Bento cao cấp có vầng sáng tương tác bám theo con trỏ chuột (60fps, cập nhật
 * trực tiếp biến CSS không làm re-render component).
 */
export function SpotlightCard({
  children,
  className,
  as = "div",
  tone = "default",
  onPointerMove,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: SpotlightTag;
  tone?: "default" | "mint" | "cream" | "violet";
} & HTMLAttributes<HTMLElement>) {
  const handleMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") {
      const rect = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--spot-x", `${Math.round(e.clientX - rect.left)}px`);
      e.currentTarget.style.setProperty("--spot-y", `${Math.round(e.clientY - rect.top)}px`);
    }
    onPointerMove?.(e);
  };

  const Tag = as;
  return (
    <Tag
      onPointerMove={handleMove}
      className={cn(
        "glass-card spotlight-card",
        tone === "mint" && "glass-tone-mint",
        tone === "cream" && "glass-tone-cream",
        tone === "violet" && "glass-tone-violet",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Đếm số mượt khi xuất hiện trong khung nhìn (giữ nguyên giá trị thật khi SSR).
 */
export function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
  durationMs = 760,
  className,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const animatedForRef = useRef<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = Number.isFinite(value) ? value : 0;
    const format = (n: number) => `${prefix}${Math.round(n).toLocaleString("vi-VN")}${suffix}`;

    if (isReducedMotion() || target <= 0 || animatedForRef.current === target) {
      el.textContent = format(target);
      animatedForRef.current = target;
      return;
    }

    let raf = 0;
    const run = () => {
      animatedForRef.current = target;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = format(target * eased);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      run();
      return () => cancelAnimationFrame(raf);
    }

    const observer = getRevealObserver();
    if (!observer) {
      el.textContent = format(target);
      return;
    }
    observedCallbacks.set(el, run);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      observedCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, [value, prefix, suffix, durationMs]);

  const initialText = `${prefix}${Math.round(Number.isFinite(value) ? value : 0).toLocaleString("vi-VN")}${suffix}`;
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {initialText}
    </span>
  );
}
