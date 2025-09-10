
'use client';

import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import AdminSidebar from '@/components/admin-sidebar';

// Hardcoded admin user ID for now.
// In a real application, this should be managed via roles in your database.
const ADMIN_USER_ID = 'put_admin_user_id_here'; // You can get your UID from Firebase Auth console

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.uid !== ADMIN_USER_ID) {
        // You can create a dedicated 'unauthorized' page as well
        router.push('/'); 
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.uid !== ADMIN_USER_ID) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 bg-secondary/20">
        {children}
      </main>
    </div>
  );
}
