import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'H/P News — The world, in the know',
  description: 'Live headlines, thoughtful reads, and quick games from H/P News.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
