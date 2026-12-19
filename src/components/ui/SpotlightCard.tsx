"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  reveal?: boolean;
}

export function SpotlightCard({
  children,
  className = "",
  spotlightColor,
  reveal = false,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  };

  const style: CSSProperties | undefined = spotlightColor
    ? ({ "--spotlight-color": spotlightColor } as CSSProperties)
    : undefined;

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      style={style}
      {...(reveal ? { "data-reveal": "" } : {})}
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}
