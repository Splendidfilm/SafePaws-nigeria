import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SafePaws Nigeria | Animal & Pet Health, Herd Records & Transport',
  description: 'Manage livestock herds, companion pets, vaccination protocols, treatments, and transport across Nigeria.',
  icons: { icon: '/favicon.ico', apple: '/images/safepaws-icon.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SafePaws',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
        />
      </head>
      <body className="bg-bg text-text font-sans antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
