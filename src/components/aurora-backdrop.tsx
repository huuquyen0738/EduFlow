/**
 * Phông nền cực quang nghệ thuật đa lớp (Luminous Aurora Atelier):
 * - Dải lụa cực quang chuyển động mềm (Indigo · Violet · Emerald · Amber)
 * - Vòm ánh sáng chân trời (Horizon Arc) + lưới toạ độ phối cảnh mờ
 * - Vòng quang học trang trí tinh tế, tự tắt chuyển động khi bật prefers-reduced-motion.
 */
export function AuroraBackdrop({ variant = "app" }: { variant?: "landing" | "app" }) {
  const isLanding = variant === "landing";
  return (
    <div className="aurora-stage" data-variant={variant} aria-hidden="true">
      {/* Các dải cực quang chuyển động chậm */}
      <div className="aurora-ribbon aurora-ribbon-1" />
      <div className="aurora-ribbon aurora-ribbon-2" />
      <div className="aurora-ribbon aurora-ribbon-3" />
      {isLanding ? <div className="aurora-ribbon aurora-ribbon-4" /> : null}

      {/* Vòm sáng chân trời phía trên */}
      <div className="aurora-horizon" />

      {/* Lưới chấm và đường toạ độ mảnh */}
      <div className="aurora-mesh-grid" />

      {/* Vòng quỹ đạo ánh sáng trang trí */}
      {isLanding ? (
        <svg
          className="aurora-orbits"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
        >
          <ellipse
            cx="720"
            cy="140"
            rx="620"
            ry="250"
            stroke="currentColor"
            strokeOpacity="0.11"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <ellipse
            cx="720"
            cy="140"
            rx="440"
            ry="175"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
          <circle cx="210" cy="235" r="3" fill="currentColor" fillOpacity="0.28" />
          <circle cx="1220" cy="195" r="3.5" fill="currentColor" fillOpacity="0.25" />
          <circle cx="1060" cy="310" r="2.2" fill="currentColor" fillOpacity="0.22" />
          <circle cx="350" cy="325" r="2.2" fill="currentColor" fillOpacity="0.22" />
        </svg>
      ) : null}
    </div>
  );
}
