
'use client';

import { AuthProvider } from '@/context/auth-context';
import SupportChatWidget from '@/components/support-chat-widget';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';

function AppLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        {children}
        <SupportChatWidget />
      </main>
      <Footer />
    </div>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AppLayoutContent>{children}</AppLayoutContent>
    </AuthProvider>
  );
}
