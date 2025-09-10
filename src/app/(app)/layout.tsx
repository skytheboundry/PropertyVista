
'use client';

import { useAuth, AuthProvider } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import SupportChatWidget from '@/components/support-chat-widget';
import { Sidebar, SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import UserSidebar from '@/components/user-sidebar';
import UserHeader from '@/components/user-header';
import { Loader2 } from 'lucide-react';

function AppLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
       <div className="hidden border-r bg-muted/40 md:block">
        <UserSidebar />
      </div>
      <div className="flex flex-col">
        <UserHeader />
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {children}
          <SupportChatWidget />
        </main>
      </div>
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
       <SidebarProvider>
          <AppLayoutContent>{children}</AppLayoutContent>
       </SidebarProvider>
    </AuthProvider>
  )
}
