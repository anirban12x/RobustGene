"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { isFeatureUnlocked } from "@/lib/stages";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const unlocked = isFeatureUnlocked("kpiCards");

  React.useEffect(() => {
    router.replace("/prototype");
  }, [router, unlocked]);

  return (
    <div className="border border-[#CBD5E1] bg-white p-6 font-mono text-xs text-[#475569]">
      Redirecting to Section 11 · Prototype...
    </div>
  );
}
