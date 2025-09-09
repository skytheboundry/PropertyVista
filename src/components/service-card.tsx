
'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { PiggyBank, ShieldCheck, FileCheck, Headset } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Service } from '@/lib/types';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import ServiceQueryForm from './service-query-form';

const icons: { [key: string]: LucideIcon } = {
  PiggyBank,
  ShieldCheck,
  FileCheck,
  Headset,
};

interface ServiceCardProps {
    service: Service;
}

export function ServiceCard({ service }: ServiceCardProps) {
    const Icon = icons[service.icon];
    const isInteractive = service.title === 'Title Insurance';

    const cardContent = (
        <Card className={`text-center h-full ${isInteractive ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}>
            <CardHeader>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                {Icon && <Icon className="h-8 w-8" />}
            </div>
            </CardHeader>
            <CardContent>
            <h3 className="text-xl font-bold">{service.title}</h3>
            <p className="mt-2 text-muted-foreground">{service.description}</p>
            </CardContent>
        </Card>
    );

    if (isInteractive) {
        return (
            <Dialog>
                <DialogTrigger asChild>{cardContent}</DialogTrigger>
                <DialogContent>
                    <ServiceQueryForm serviceTitle={service.title} />
                </DialogContent>
            </Dialog>
        );
    }

    return cardContent;
}
