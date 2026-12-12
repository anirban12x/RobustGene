"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-9 w-full border border-[#CBD5E1] bg-white px-3 py-1 font-mono text-sm text-[#0F172A] placeholder:text-[#64748B] focus-visible:border-[#0F172A] focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:opacity-60",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
