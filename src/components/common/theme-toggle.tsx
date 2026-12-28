"use client";

import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  function toggleTheme() {
    const currentTheme =
      resolvedTheme ??
      (document.documentElement.classList.contains("dark")
        ? "dark"
        : "light");

    setTheme(currentTheme === "dark" ? "light" : "dark");
  }

  return (
    <motion.button
      type="button"
      aria-label="Toggle light and dark mode"
      title="Toggle theme"
      onClick={toggleTheme}
      whileHover={reduceMotion ? undefined : { scale: 1.08 }}
      whileTap={reduceMotion ? undefined : { scale: 0.9 }}
      className="relative flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground"
    >
      <Sun
        aria-hidden="true"
        className="absolute size-5 rotate-0 scale-100 transition-transform duration-300 motion-reduce:transition-none dark:-rotate-90 dark:scale-0"
      />

      <Moon
        aria-hidden="true"
        className="absolute size-5 rotate-90 scale-0 transition-transform duration-300 motion-reduce:transition-none dark:rotate-0 dark:scale-100"
      />
    </motion.button>
  );
}