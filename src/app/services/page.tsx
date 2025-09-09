import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getServices } from '@/lib/mock-data';
import { PiggyBank, ShieldCheck, FileCheck, Headset } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const icons: { [key: string]: LucideIcon } = {
  PiggyBank,
  ShieldCheck,
  FileCheck,
  Headset,
};

export default async function ServicesPage() {
    const services = await getServices();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section id="services" className="py-12 md:py-24">
          <div className="container mx-auto">
            <h2 className="mb-8 text-center font-headline text-3xl font-bold md:text-4xl">
              Our Services
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              {services.map((service) => {
                const Icon = icons[service.icon];
                return (
                <Card key={service.title} className="text-center">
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
            })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
