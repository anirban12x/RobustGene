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
    onFileSelected(files[0]);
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
        className={`flex cursor-pointer flex-col items-center justify-center border-2 border-dashed p-6 text-center transition-colors ${
          isDragging ? "border-[#0F172A] bg-[#F1F5F9]" : "border-[#CBD5E1] bg-white hover:border-[#0F172A]"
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
        <UploadCloud className="mb-2 h-8 w-8 text-[#1D4ED8]" />
        <p className="text-sm font-semibold text-[#0F172A]">
          {isUploading ? "Validating CSV..." : "Drag and drop network CSV, or click to browse"}
        </p>
        <p className="mt-1 font-mono text-xs text-[#475569]">
          Columns: source, target, weight (max 5 MB, 5-5000 nodes, 10-50000 edges)
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="secondary" onClick={onLoadDemo} disabled={disabled || isUploading}>
          <Database className="mr-2 h-4 w-4 text-[#1D4ED8]" />
          Load Demo Network (Synthetic Data)
        </Button>

        {stats && filename && (
          <div className="flex items-center gap-2 border border-[#0F172A] bg-[#F1F5F9] px-3 py-1.5 font-mono text-xs text-[#0F172A]">
            <FileSpreadsheet className="h-4 w-4 text-[#047857]" />
            <span>{filename}</span>
            {isDemo && <span className="bg-[#B45309] px-1.5 py-0.5 text-[10px] text-white">SYNTHETIC DATA</span>}
            <span className="text-[#475569]">
              {stats.total_nodes}N · {stats.total_edges}E · d={stats.density.toFixed(3)}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 border border-[#BE123C] border-l-4 bg-white p-3 text-xs text-[#BE123C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
