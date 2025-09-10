
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, ChevronDown, Wallet, MessageSquare, Home } from 'lucide-react';
import { Logo } from './logo';
import { useAuth } from '@/context/auth-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { listenToUserConversations } from '@/lib/mock-data';
import type { Conversation } from '@/lib/types';
import { Badge } from './ui/badge';

const mainNavLinks = [
  { href: '/properties', label: 'Properties' },
  { href: '/messages', label: 'Messages' },
  { href: '/register-property', label: 'Register Property' },
];

const moreNavLinks = [
    { href: '/development', label: 'Development' },
    { href: '/partners', label: 'Partners' },
    { href: '/careers', label: 'Careers' },
    { href: '/generate-description', label: 'AI Tool' },
];

const allNavLinks = [...mainNavLinks, ...moreNavLinks];

export function Header() {
    const { user, signOut } = useAuth();
    const router = useRouter();
    const [unreadConversations, setUnreadConversations] = useState(0);

    useEffect(() => {
        if (!user) {
            setUnreadConversations(0);
            return;
        }

        const unsubscribe = listenToUserConversations(user.uid, (convos: Conversation[]) => {
            const unreadCount = convos.reduce((acc, convo) => {
                const count = convo.unreadCounts?.[user.uid] || 0;
                return count > 0 ? acc + 1 : acc;
            }, 0);
            setUnreadConversations(unreadCount);
        });

        return () => unsubscribe();
    }, [user]);

    const handleSignOut = async () => {
        await signOut();
        router.push('/');
    };
    
    const getInitials = (name: string | null | undefined) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('');
    }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 dark:bg-slate-900/95 dark:border-slate-800">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="mr-4 hidden md:flex">
          <Logo />
        </div>
        <nav className="hidden items-center gap-4 text-sm md:flex lg:gap-6">
            {mainNavLinks.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="font-medium text-muted-foreground transition-colors hover:text-foreground dark:text-slate-300 dark:hover:text-white"
                >
                    {link.label}
                </Link>
            ))}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-1 font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-transparent p-0 h-auto dark:text-slate-300 dark:hover:text-white">
                        More
                        <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="dark:bg-slate-800 dark:border-slate-700">
                    {moreNavLinks.map(link => (
                        <DropdownMenuItem key={link.href} asChild className="dark:text-slate-300 dark:focus:bg-slate-700 dark:focus:text-white">
                            <Link href={link.href}>{link.label}</Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </nav>
        <div className="flex items-center md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="dark:text-white">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="dark:bg-slate-900 dark:border-slate-800">
                  <div className="py-4">
                      <Logo />
                  </div>
                <nav className="grid gap-6 text-lg font-medium">
                  {allNavLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground dark:text-slate-300 dark:hover:text-white"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
        </div>
        <div className="flex items-center gap-2">
            {user ? (
                <>
                <Button variant="ghost" size="icon" asChild className="relative dark:text-white">
                    <Link href="/messages">
                        <MessageSquare />
                        {unreadConversations > 0 && (
                            <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center p-0">{unreadConversations}</Badge>
                        )}
                    </Link>
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 dark:bg-slate-800 dark:border-slate-700" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal dark:text-white">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{user.displayName}</p>
                                <p className="text-xs leading-none text-muted-foreground dark:text-slate-400">{user.email}</p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="dark:bg-slate-700"/>
                        <DropdownMenuItem className="cursor-pointer focus:bg-transparent dark:text-slate-300">
                            <Wallet className="mr-2 h-4 w-4" />
                            <span>Wallet: ₹{user.walletBalance.toFixed(2)}</span>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild className="cursor-pointer dark:text-slate-300 dark:focus:bg-slate-700 dark:focus:text-white">
                           <Link href="/recharge">
                                <Wallet className="mr-2 h-4 w-4" />
                                <span>Recharge Wallet</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="dark:bg-slate-700"/>
                         <DropdownMenuItem asChild className="cursor-pointer dark:text-slate-300 dark:focus:bg-slate-700 dark:focus:text-white">
                           <Link href="/agent/inbox">
                                <MessageSquare className="mr-2 h-4 w-4" />
                                <span>Agent Inbox</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="cursor-pointer dark:text-slate-300 dark:focus:bg-slate-700 dark:focus:text-white">
                           <Link href="/my-properties">
                                <Home className="mr-2 h-4 w-4" />
                                <span>My Properties</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="dark:bg-slate-700"/>
                        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer dark:text-slate-300 dark:focus:bg-slate-700 dark:focus:text-white">
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                </>
            ) : (
                <>
                    <Button variant="ghost" asChild>
                        <Link href="/login" className="dark:text-white">Sign In</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/register">Register</Link>
                    </Button>
                </>
            )}
        </div>
      </div>
    </header>
  );
}
