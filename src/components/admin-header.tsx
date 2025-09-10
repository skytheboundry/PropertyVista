
'use client';

import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import AdminSidebar from './admin-sidebar';
import Link from 'next/link';
import { Logo } from './logo';

export default function AdminHeader() {
  return (
    <header className="flex h-14 items-center justify-between gap-4 border-b bg-muted/40 px-4 md:justify-end lg:h-[60px] lg:px-6">
      <div className="md:hidden">
        <Sheet>
            <SheetTrigger asChild>
            <Button
                variant="outline"
                size="icon"
                className="shrink-0"
            >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
            </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
                <AdminSidebar />
            </SheetContent>
        </Sheet>
      </div>
      <div>
        {/* You can add user dropdown or other header items here */}
      </div>
    </header>
  );
}
