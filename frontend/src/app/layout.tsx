import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { Activity } from "lucide-react";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "RobustGene — Perturbation-Based Gene Prioritization",
  description:
    "Measure rank stability, hub dependence, and Robust Score for biological interaction networks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#0F172A] font-sans text-[#F8FAFC] antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur">
              <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                <Link href="/" className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-base font-semibold tracking-tight text-slate-50">
                      RobustGene
                    </span>
                    <span className="ml-2 hidden text-xs text-slate-400 sm:inline">
                      Perturbation Reliability Framework
                    </span>
                  </div>
                </Link>
                <nav className="flex items-center gap-4 text-sm">
                  <Link
                    href="/"
                    className="text-slate-300 transition-colors hover:text-emerald-400"
                  >
                    Upload &amp; Configure
                  </Link>
                  <Link
                    href="/dashboard"
                    className="text-slate-300 transition-colors hover:text-emerald-400"
                  >
                    Dashboard
                  </Link>
                </nav>
              </div>
            </header>
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
