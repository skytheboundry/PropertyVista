
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Building2, Briefcase, Bot, LogOut, ChevronDown, Wallet, MessageSquare, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { useAuth } from '@/context/auth-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const mainNavLinks = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/properties', label: 'Properties', icon: Building2 },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/my-properties', label: 'My Properties', icon: Home },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const moreLinks = [
    { href: '/development', label: 'Development'},
    { href: '/partners', label: 'Partners'},
    { href: '/careers', label: 'Careers'},
    { href: '/generate-description', label: 'AI Tool'},
]

interface UserSidebarProps {
  onLinkClick?: () => void;
}

export default function UserSidebar({ onLinkClick }: UserSidebarProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    onLinkClick?.();
    router.push('/login');
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('');
  }

  const handleLinkClick = (href: string) => {
    onLinkClick?.();
    router.push(href);
  };

  if (!user) return null;

  return (
    <div className="flex h-full max-h-screen flex-col gap-2">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4 space-y-1">
          {mainNavLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href)
                }}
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
           <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary font-normal">
                         <Bot className="h-4 w-4" />
                        <span>More</span>
                        <ChevronDown className="ml-auto h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="start">
                    {moreLinks.map(link => (
                        <DropdownMenuItem key={link.href} asChild onClick={onLinkClick}>
                            <Link href={link.href}>{link.label}</Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </nav>
      </div>
       <div className="mt-auto p-4 border-t">
        <div className="flex items-center gap-4">
             <Avatar className="h-9 w-9">
                <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 truncate">
                <p className="text-sm font-semibold">{user.displayName}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
            </Button>
        </div>
        <Link href="/recharge" onClick={onLinkClick} className="mt-4 block">
          <div className="p-3 rounded-lg bg-secondary flex justify-between items-center hover:bg-secondary/80 transition-colors">
              <div>
                  <p className="text-sm font-medium">Wallet Balance</p>
                  <p className="text-xl font-bold">₹{user.walletBalance.toFixed(2)}</p>
              </div>
              <div className="p-2 rounded-md bg-background">
                  <Wallet className="h-5 w-5 text-primary" />
              </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
