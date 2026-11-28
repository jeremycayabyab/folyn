import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ColorModeProvider } from '@/components/theme/ColorModeProvider';
import { getSiteUrl } from '@/lib/env';
import { COLOR_MODE_INIT_SCRIPT } from '@/lib/theme/color-mode';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: 'Folyn — Multi-Tenant Portfolio Engine for Developers & Builders',
  description:
    'Claim your /u/[username] URL, curate projects, experience, and skills in a private dashboard, preview drafts safely, and publish a fast portfolio.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ColorModeProvider>{children}</ColorModeProvider>
      </body>
    </html>
  );
}
