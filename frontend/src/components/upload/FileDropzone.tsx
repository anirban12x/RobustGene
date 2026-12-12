"use client";

import * as React from "react";
import { AlertCircle, Database, FileSpreadsheet, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GraphStats } from "@/lib/types";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  onLoadDemo: () => void;
  isUploading: boolean;
  disabled: boolean;
  filename: string | null;
  isDemo: boolean;
  stats: GraphStats | null;
  error: string | null;
}

export function FileDropzone({
  onFileSelected,
  onLoadDemo,
  isUploading,
  disabled,
  filename,
  isDemo,
  stats,
  error,
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.name.toLowerCase().endsWith(".csv")) {
      onFileSelected(file);
      return;
    }
    onFileSelected(file);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-slate-700 bg-slate-950/60 hover:border-slate-500"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          aria-label="Upload CSV interaction network"
        />
        <UploadCloud className="mb-3 h-10 w-10 text-emerald-400" />
        <p className="text-sm font-medium text-slate-100">
          {isUploading
            ? "Validating and building network..."
            : "Drag and drop your network CSV here, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Required columns: <code className="font-mono text-slate-200">source, target, weight</code>{" "}
          (max 5 MB, 5–5,000 nodes, 10–50,000 edges)
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onLoadDemo}
          disabled={disabled || isUploading}
        >
          <Database className="mr-2 h-4 w-4 text-emerald-400" />
          Load Demo Network (Synthetic Data)
        </Button>

        {stats && filename && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200">
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            <span className="font-mono">{filename}</span>
            {isDemo && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                Synthetic Data
              </span>
            )}
            <span className="text-slate-300">
              {stats.total_nodes} nodes · {stats.total_edges} edges · density {stats.density.toFixed(3)}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-rose-500/50 bg-rose-500/10 p-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
