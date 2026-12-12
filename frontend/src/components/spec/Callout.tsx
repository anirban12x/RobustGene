import * as React from "react";

export type CalloutTag = "OBJECTIVE" | "KEY IDEA" | "RESEARCH GAP" | "DECISION" | "LIMITATION";

const TAG_COLORS: Record<CalloutTag, string> = {
  OBJECTIVE: "border-l-[#1D4ED8] text-[#1D4ED8]",
  "KEY IDEA": "border-l-[#0F766E] text-[#0F766E]",
  "RESEARCH GAP": "border-l-[#6D28D9] text-[#6D28D9]",
  DECISION: "border-l-[#B45309] text-[#B45309]",
  LIMITATION: "border-l-[#BE123C] text-[#BE123C]",
};

export function Callout({
  tag,
  children,
}: {
  tag: CalloutTag;
  children: React.ReactNode;
}) {
  const colorCls = TAG_COLORS[tag];
  return (
    <div className={`border border-[#CBD5E1] border-l-4 bg-white px-4 py-3 ${colorCls.split(" ")[0]}`}>
      <div className={`font-mono text-xs font-semibold uppercase tracking-wider ${colorCls.split(" ")[1]}`}>
        {tag}
      </div>
      <div className="mt-1 max-w-[70ch] text-sm leading-relaxed text-[#0F172A]">
        {children}
      </div>
    </div>
  );
}
