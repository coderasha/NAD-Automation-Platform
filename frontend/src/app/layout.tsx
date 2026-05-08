import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from '../components/layout/providers';

export const metadata: Metadata = {
  title: 'NAD Automation Platform',
  description: 'Enterprise SaaS platform for NAD-ready academic data processing',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
