
'use client';

import { useAuth, AuthProvider } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import SupportChatWidget from '@/components/support-chat-widget';
import { Sidebar, SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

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
    // You can show a loader here while checking auth status
    return null; 
  }

  return (
    <SidebarProvider>
        <Sidebar>
        </Sidebar>
        <SidebarInset>
            {children}
            <SupportChatWidget />
        </SidebarInset>
    </SidebarProvider>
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
  )
}
