import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { siteConfig } from '@/config/site';
import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from 'next-themes';
import { Spline_Sans, Spline_Sans_Mono } from 'next/font/google';
import type { ReactNode } from 'react';

const sans = Spline_Sans({
  variable: '--font-spline-sans',
  subsets: ['latin'],
});

const mono = Spline_Sans_Mono({
  variable: '--font-spline-sans-mono',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f5fa' },
    { media: '(prefers-color-scheme: dark)', color: '#1b202c' },
  ],
};

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
