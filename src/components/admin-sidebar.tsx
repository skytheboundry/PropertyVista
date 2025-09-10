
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
import type { Conversation } from '@/lib/types';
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
    <div className="hidden md:flex flex-col w-64 bg-background border-r">
      <div className="p-4">
        <Logo />
      </div>
      <Separator />
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navLinks.map((link) => {
          const isActive = pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                isActive && 'bg-muted text-primary'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {link.label}
              </div>
              {link.id === 'support' && unreadSupportCount > 0 && (
                <Badge className="h-5">{unreadSupportCount}</Badge>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-4 space-y-2">
         <Separator />
         {bottomLinks.map((link) => {
          const isActive = pathname.startsWith(link.href);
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
            </Link>
          );
        })}
      </div>
    </div>
  );
}
