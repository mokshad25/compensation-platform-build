import type { Metadata } from 'next';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import './globals.css';

export const metadata: Metadata = {
  title: 'CompTrack — Compensation Intelligence',
  description:
    'Real compensation data for Indian tech. Compare offers, benchmark levels, negotiate with confidence.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[--color-bg] text-[--color-text]">
        {/*
          NuqsAdapter: provides SearchParams context so nuqs hooks (useQueryStates)
          can read/write URL params without SSR hydration mismatches.
          Must wrap the entire app to support filter state sharing across routes.
        */}
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
