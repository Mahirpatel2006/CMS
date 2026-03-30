import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'DiagramAI — Natural Language to Diagrams',
  description:
    'Describe your system in plain English and instantly generate professional, editable architecture, workflow, and database diagrams.',
  keywords: ['diagram', 'AI', 'architecture', 'workflow', 'database schema', 'Gemini'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
