
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, HelpCircle, Users, Settings, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { Separator } from './ui/separator';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { listenToSupportConversations } from '@/lib/mock-data';
import { Badge } from './ui/badge';

const navLinks = [
  { href: '/admin', label: 'Dashboard', icon: Home, id: 'dashboard' },
  { href: '/admin/queries', label: 'Service Queries', icon: HelpCircle, id: 'queries' },
  { href: '/admin/users', label: 'Manage Users', icon: Users, id: 'users' },
  { href: '/admin/support', label: 'Customer Support Chats', icon: LifeBuoy, id: 'support' },
];

const bottomLinks = [
    { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = listenToSupportConversations((convos) => {
        const totalUnread = convos.reduce((count, convo) => {
            const hasUnread = Object.values(convo.messages).some(msg => !msg.read && msg.senderId !== user.uid);
            return count + (hasUnread ? 1 : 0);
        }, 0);
        setUnreadSupportCount(totalUnread);
    });

    return () => unsubscribe();
  }, [user]);


  return (
    <div className="flex h-full max-h-screen flex-col gap-2">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Logo />
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4 space-y-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                  isActive && 'bg-muted text-primary'
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
                {link.id === 'support' && unreadSupportCount > 0 && (
                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                    {unreadSupportCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="mt-auto p-4">
        {/* Additional footer content can go here if needed */}
      </div>
    </div>
  );
}
