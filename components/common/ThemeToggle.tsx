'use client';

import { useMounted } from '@/hooks/useMounted';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="absolute right-4 top-4 md:right-6 md:top-6 z-50 h-10 w-10 rounded-md border bg-card" />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="absolute right-4 top-4 z-50 flex cursor-pointer md:right-6 md:top-6 h-10 w-10 items-center justify-center rounded-md border bg-card text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
      aria-label={isDark ? 'Use light theme' : 'Use dark theme'}
      title={isDark ? 'Use light theme' : 'Use dark theme'}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
