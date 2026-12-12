"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_PAGES } from "@/lib/pages";

interface PageFrameProps {
  slug: string;
  children: React.ReactNode;
}

export function PageFrame({ slug, children }: PageFrameProps) {
  const index = SITE_PAGES.findIndex((p) => p.slug === slug);
  const page = SITE_PAGES[index] ?? SITE_PAGES[0];
  const prev = index > 0 ? SITE_PAGES[index - 1] : null;
  const next = index >= 0 && index < SITE_PAGES.length - 1 ? SITE_PAGES[index + 1] : null;

  return (
    <article className="space-y-6">
      <header className="border-b border-[#0F172A] pb-4">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
          SECTION {page.num} / 16
        </div>
        <h1 className="mt-1 text-[32px] font-semibold leading-tight tracking-tight text-[#0F172A]">
          {page.title}
        </h1>
        <p className="mt-1.5 max-w-[70ch] text-base text-[#475569]">
          {page.objective}
        </p>
      </header>

      <div className="space-y-6">{children}</div>

      <footer className="space-y-4 border-t border-[#0F172A] pt-4">
        <div className="border border-[#CBD5E1] border-l-4 border-l-[#0F172A] bg-[#F1F5F9] px-4 py-3">
          <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
            IN ONE SENTENCE
          </div>
          <p className="mt-1 text-sm font-semibold text-[#0F172A]">
            {page.inOneSentence}
          </p>
        </div>

        <div className="no-print flex items-center justify-between gap-4">
          {prev ? (
            <Link href={prev.href}>
              <Button variant="secondary" size="sm">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                {prev.num} · {prev.title}
              </Button>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={next.href}>
              <Button variant="default" size="sm">
                {next.num} · {next.title}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </footer>
    </article>
  );
}
