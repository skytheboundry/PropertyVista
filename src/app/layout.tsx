
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { seedAllData } from '@/lib/mock-data';
import { ToastProvider } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: 'Vista Property',
  description: 'Find Your Dream Home with Vista Property',
  icons: null,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await seedAllData();
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <ToastProvider>
          {children}
        </ToastProvider>
        <Toaster />
      </body>
    </html>
  );
}
