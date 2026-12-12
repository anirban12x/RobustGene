"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Lock, Menu, MonitorPlay, Settings, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SITE_PAGES } from "@/lib/pages";
import { isStageUnlocked, STAGES, type StageLevel } from "@/lib/stages";
import { useRobustGeneStore } from "@/lib/store";

const STAGE_STORAGE_KEY = "robustgene_unlocked_stage";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { unlockedStage, setUnlockedStage } = useRobustGeneStore();

  const [selectedStageView, setSelectedStageView] = React.useState<StageLevel>(1);
  const [lockedModalStage, setLockedModalStage] = React.useState<StageLevel | null>(null);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [isPresenting, setIsPresenting] = React.useState(false);
  const [tourActive, setTourActive] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STAGE_STORAGE_KEY);
      if (saved === "1" || saved === "2" || saved === "3") {
        setUnlockedStage(Number(saved) as StageLevel);
      }
    } catch {
      // ignore storage errors
    }
  }, [setUnlockedStage]);

  const handleChangeUnlockedStage = (stage: StageLevel) => {
    setUnlockedStage(stage);
    if (selectedStageView > stage) {
      setSelectedStageView(stage);
    }
    try {
      window.localStorage.setItem(STAGE_STORAGE_KEY, String(stage));
    } catch {
      // ignore storage errors
    }
  };

  const currentIdx = Math.max(
    0,
    SITE_PAGES.findIndex((p) => p.href === pathname),
  );
  const currentPage = SITE_PAGES[currentIdx] ?? SITE_PAGES[0];

  React.useEffect(() => {
    if (!isPresenting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsPresenting(false);
      } else if (e.key === "ArrowRight") {
        const next = SITE_PAGES[Math.min(SITE_PAGES.length - 1, currentIdx + 1)];
        if (next) router.push(next.href);
      } else if (e.key === "ArrowLeft") {
        const prev = SITE_PAGES[Math.max(0, currentIdx - 1)];
        if (prev) router.push(prev.href);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPresenting, currentIdx, router]);

  const handleStageClick = (stage: StageLevel) => {
    if (!isStageUnlocked(stage, unlockedStage)) {
      setLockedModalStage(stage);
      return;
    }
    setSelectedStageView(stage);
    if (stage >= 2 && pathname !== "/prototype") {
      router.push("/prototype");
    }
  };

  const lockedMeta = lockedModalStage ? STAGES[lockedModalStage] : null;

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#0F172A] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-3">
            {!isPresenting && (
              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="border border-[#CBD5E1] p-1.5 text-[#0F172A] lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}
            <Link href="/" className="flex items-center gap-2">
              <span className="bg-[#0F172A] px-2 py-0.5 font-mono text-xs font-semibold text-white">
                RG-14
              </span>
              <span className="font-mono text-sm font-semibold tracking-tight text-[#0F172A]">
                ROBUSTGENE
              </span>
              <span className="hidden font-mono text-xs text-[#475569] sm:inline">
                // LAB MANUAL &amp; PROTOTYPE
              </span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stage Switcher */}
            <div className="flex items-center border border-[#CBD5E1] bg-[#F1F5F9] p-0.5">
              {([1, 2, 3] as StageLevel[]).map((stageNum) => {
                const unlocked = isStageUnlocked(stageNum, unlockedStage);
                const active = unlocked && selectedStageView === stageNum;
                return (
                  <button
                    key={stageNum}
                    type="button"
                    onClick={() => handleStageClick(stageNum)}
                    className={`flex items-center gap-1 px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#0F172A] text-white"
                        : unlocked
                          ? "text-[#0F172A] hover:bg-white"
                          : "text-[#475569] hover:bg-white"
                    }`}
                  >
                    {!unlocked && <Lock className="h-3 w-3" />}
                    <span>{STAGES[stageNum].label}</span>
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              variant={tourActive ? "default" : "secondary"}
              size="sm"
              onClick={() => setTourActive((v) => !v)}
            >
              <Compass className="mr-1.5 h-3.5 w-3.5" />
              Guided Tour
            </Button>

            <Button
              type="button"
              variant={isPresenting ? "default" : "outline"}
              size="sm"
              onClick={() => setIsPresenting((v) => !v)}
            >
              <MonitorPlay className="mr-1.5 h-3.5 w-3.5" />
              {isPresenting ? "Exit Present (Esc)" : "Present"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label="Stage Settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {tourActive && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CBD5E1] bg-[#F1F5F9] px-4 py-2 text-xs">
            <div>
              <span className="font-mono font-semibold uppercase text-[#1D4ED8]">
                10-MIN GUIDED TOUR · STEP {currentPage.num}/16:
              </span>{" "}
              <span className="text-[#0F172A]">{currentPage.tourNote}</span>
            </div>
            <span className="font-mono text-[#475569]">
              Stage unlocked: {unlockedStage} ({STAGES[unlockedStage].label})
            </span>
          </div>
        )}

        {isPresenting && (
          <div className="border-t border-[#CBD5E1] bg-[#0F172A] px-4 py-1.5 font-mono text-xs text-white">
            PRESENTATION MODE ACTIVE — Use Left / Right Arrow keys to step through sections · Press Esc to exit
          </div>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-[1440px]">
        {/* Left Sidebar (01 to 16) */}
        {!isPresenting && (
          <aside
            className={`no-print w-64 shrink-0 border-r border-[#CBD5E1] bg-white ${
              mobileMenuOpen ? "fixed inset-y-12 left-0 z-20 block overflow-y-auto" : "hidden lg:block"
            }`}
          >
            <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]">
              INDEX · SECTIONS 01–16
            </div>
            <nav aria-label="Project sections" className="divide-y divide-[#CBD5E1]">
              {SITE_PAGES.map((p) => {
                const isActive = pathname === p.href;
                return (
                  <Link
                    key={p.num}
                    href={p.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 text-xs transition-colors ${
                      isActive
                        ? "bg-[#0F172A] font-semibold text-white"
                        : "bg-white text-[#0F172A] hover:bg-[#F1F5F9]"
                    }`}
                  >
                    <span className={`font-mono ${isActive ? "text-white" : "text-[#475569]"}`}>
                      {p.num}
                    </span>
                    <span className="truncate">{p.title}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main
          className={`min-w-0 flex-1 px-4 py-6 sm:px-8 ${
            isPresenting ? "mx-auto max-w-5xl text-[18px]" : ""
          }`}
        >
          {children}
        </main>
      </div>

      {/* Locked Stage Dialog */}
      <Dialog
        open={lockedModalStage !== null}
        onOpenChange={(open) => {
          if (!open) setLockedModalStage(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider">
              <Lock className="h-4 w-4 text-[#B45309]" />
              {lockedMeta?.semesterLabel} — Scheduled for this evaluation
            </DialogTitle>
          </DialogHeader>
          {lockedMeta && (
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-[#475569]">{lockedMeta.summary}</p>
              <div className="border border-[#CBD5E1] bg-[#F1F5F9] p-3">
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                  PLANNED DELIVERABLES
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#0F172A]">
                  {lockedMeta.plannedItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <p className="font-mono text-xs text-[#475569]">
                Currently unlocked: Stage {unlockedStage} ({STAGES[unlockedStage].label}).
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Settings Dialog (Toggle Unlocked Stage) */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-sm uppercase tracking-wider">
              <Settings className="h-4 w-4 text-[#0F172A]" />
              Evaluation Stage Settings
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-xs text-[#475569]">
              Select the active evaluation stage. Cumulative unlocking controls access to Stage 2
              (custom CSV upload, parameter sliders, KPI cards) and Stage 3 views.
            </p>
            <div className="space-y-2">
              {([1, 2, 3] as StageLevel[]).map((stageNum) => {
                const meta = STAGES[stageNum];
                const isSelected = unlockedStage === stageNum;
                return (
                  <button
                    key={stageNum}
                    type="button"
                    onClick={() => handleChangeUnlockedStage(stageNum)}
                    className={`w-full border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-[#0F172A] bg-[#0F172A] text-white"
                        : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-semibold">
                      <span>
                        STAGE {stageNum} · {meta.semesterLabel}
                      </span>
                      <span>{isSelected ? "ACTIVE" : "SELECT"}</span>
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        isSelected ? "text-[#CBD5E1]" : "text-[#475569]"
                      }`}
                    >
                      {meta.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
