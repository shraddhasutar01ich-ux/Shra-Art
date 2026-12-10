import React from "react";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

export function ShraLogo({ className = "", compact = false }: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div className="relative h-11 w-11 rounded-full overflow-hidden border border-rosegold-300/70 bg-white shadow-soft shrink-0">
        <img
          src="/images/shra-art-logo.png"
          alt="Shra Art — Handmade Gifts logo"
          className="h-full w-full object-cover"
        />
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-display text-2xl font-bold tracking-tight text-ink">
            Shra <span className="text-blush-600 italic">Art</span>
          </span>
          <p className="text-[10px] font-medium tracking-[0.14em] uppercase text-ink-muted mt-0.5">
            Handmade Gifts Studio
          </p>
        </div>
      )}
    </div>
  );
}
