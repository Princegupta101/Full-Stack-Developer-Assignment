import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/authContext';

export const metadata: Metadata = {
  title: 'Ajaia Docs - AI-Native Collaborative Document Editor',
  description: 'A lightweight collaborative document editor built for high performance, rich text formatting, file importing (.docx, .md, .txt), and team sharing.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
