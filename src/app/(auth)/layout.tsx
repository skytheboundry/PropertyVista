
'use client';

import { AuthProvider } from '@/context/auth-context';
import AuthLayoutContent from '@/components/auth-layout-content';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AuthLayoutContent>{children}</AuthLayoutContent>
    </AuthProvider>
  );
}
