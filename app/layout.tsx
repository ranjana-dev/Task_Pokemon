import "@/styles/globals.css";
import { ReactNode } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import Providers from "@/components/Providers";

export const metadata = {
  title: "Pokémon Explorer",
  description: "Search & explore Pokémon",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gradient-to-br from-yellow-50 to-red-50 text-gray-900 dark:from-zinc-950 dark:to-zinc-900 dark:text-zinc-100 transition-colors duration-300">
        <Providers>
          <header className="sticky top-0 z-10 border-b border-yellow-300 dark:border-red-500 bg-white/80 dark:bg-zinc-950/80 backdrop-blur shadow-md">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
              <Link
                href="/"
                className="font-bold text-2xl tracking-wide text-yellow-600 dark:text-yellow-400 hover:scale-105 transition-transform"
              >
                Pokémon Explorer
              </Link>
              <nav className="flex items-center gap-4">
                <ThemeToggle />
              </nav>
            </div>
          </header>

          <main className="mx-auto max-w-5xl px-4 py-6">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
