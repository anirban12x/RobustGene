"use client";

import * as React from "react";
import { Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface DiagramFrameProps {
  figNum: string;
  title: string;
  caption: string;
  unit?: string;
  children: React.ReactNode;
}

export function DiagramFrame({
  figNum,
  title,
  caption,
  unit = "SVG",
  children,
}: DiagramFrameProps) {
  const [enlarged, setEnlarged] = React.useState(false);

  return (
    <figure className="border border-[#CBD5E1] bg-white">
      <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
          {figNum} · {title}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-[#475569]">{unit}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setEnlarged(true)}
            className="no-print h-6 px-2 text-xs"
            aria-label={`Enlarge ${figNum}`}
          >
            <Maximize2 className="mr-1 h-3 w-3" />
            Enlarge
          </Button>
        </div>
      </div>

      <div className="bg-diagram-grid overflow-x-auto p-4">{children}</div>

      <figcaption className="border-t border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#475569]">
        {caption}
      </figcaption>

      <Dialog open={enlarged} onOpenChange={setEnlarged}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm uppercase tracking-wider">
              {figNum} · {title}
            </DialogTitle>
          </DialogHeader>
          <div className="bg-diagram-grid mt-3 overflow-auto border border-[#CBD5E1] p-6">
            {children}
          </div>
          <p className="mt-2 text-xs text-[#475569]">{caption}</p>
        </DialogContent>
      </Dialog>
    </figure>
  );
}
