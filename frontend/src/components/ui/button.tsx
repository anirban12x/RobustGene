"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "bg-[#0F172A] text-white border border-[#0F172A] hover:bg-[#1E293B]",
        secondary: "bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#0F172A] hover:bg-[#F1F5F9]",
        outline: "bg-transparent text-[#0F172A] border border-[#0F172A] hover:bg-[#0F172A] hover:text-white",
        ghost: "text-[#0F172A] hover:bg-[#F1F5F9]",
        destructive: "bg-[#BE123C] text-white border border-[#BE123C] hover:bg-[#9F1239]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
);
Button.displayName = "Button";
