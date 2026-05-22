import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vertrez Support Triage Agent',
  description:
    'An agentic support-triage demo by Vertrez — classifies, retrieves, drafts and routes incoming tickets with a human-in-the-loop.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-base text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
