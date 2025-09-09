import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { PiggyBank, ShieldCheck, FileCheck, Headset } from 'lucide-react';

export default function ServicesPage() {
    const services = [
    {
      icon: PiggyBank,
      title: 'Mortgage Services',
      description: 'We help you find the best mortgage rates to finance your new home.',
    },
    {
      icon: ShieldCheck,
      title: 'Home Insurance',
      description: 'Protect your investment with our comprehensive home insurance plans.',
    },
    {
      icon: FileCheck,
      title: 'Title Insurance',
      description: 'Ensure your ownership is clear of any claims with our title insurance.',
    },
    {
      icon: Headset,
      title: '24/7 Support',
      description: 'Our team is always available to assist you with any inquiries.',
    },
  ];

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
              {services.map((service) => (
                <Card key={service.title} className="text-center">
                  <CardHeader>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <service.icon className="h-8 w-8" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="text-xl font-bold">{service.title}</h3>
                    <p className="mt-2 text-muted-foreground">{service.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
