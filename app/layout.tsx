import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { siteConfig } from '@/config/site';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const viewport: Viewport = {
  themeColor: '#18181b',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="font-sans antialiased">
        <Toaster />
        <div className="flex min-h-dvh flex-col bg-gray-900">{children}</div>
      </body>
    </html>
  );
}
