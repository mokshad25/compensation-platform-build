import type { Metadata } from 'next';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/shared/components/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'CompTrack — Compensation Intelligence',
  description:
    'Real compensation data for Indian tech. Compare offers, benchmark levels, negotiate with confidence.',
};

// Inline script that runs before React hydration to prevent flash of wrong theme
const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-[--color-bg] text-[--color-text]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-white focus:text-zinc-900 focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm font-semibold"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <NuqsAdapter>{children}</NuqsAdapter>
        </ThemeProvider>
        <Toaster
          position="bottom-right"
          offset={{ bottom: 72 }}
          toastOptions={{
            classNames: {
              toast: 'font-sans text-[13px]',
              title: 'font-semibold',
            },
          }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
