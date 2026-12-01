import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import './search-overrides.css';
import './viewport-overrides.css';

export const metadata: Metadata = {
  title: 'H/P News — The world, in the know',
  description: 'Live headlines, thoughtful reads, and quick games from H/P News.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Analytics /></body></html>;
}
