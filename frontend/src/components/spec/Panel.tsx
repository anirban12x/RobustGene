import * as React from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  code: string;
  title: string;
  rightLabel?: string;
  important?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Panel({
  code,
  title,
  rightLabel,
  important = false,
  className,
  children,
}: PanelProps) {
  return (
    <section
      className={cn(
        "border bg-white",
        important ? "border-[#0F172A]" : "border-[#CBD5E1]",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 border-b bg-[#F1F5F9] px-3 py-2",
          important ? "border-[#0F172A]" : "border-[#CBD5E1]",
        )}
      >
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
          {code} · {title}
        </div>
        {rightLabel && (
          <div className="font-mono text-xs text-[#475569]">{rightLabel}</div>
        )}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
