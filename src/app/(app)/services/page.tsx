
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getServices } from '@/lib/mock-data';
import { ServiceCard } from '@/components/service-card';
import { Handshake } from 'lucide-react';

export default async function ServicesPage() {
    const services = await getServices();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-5xl py-12">
            <div className="text-center mb-12">
                <Handshake className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Our Services
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground max-w-3xl mx-auto">
                    We offer a complete suite of real estate services to make your journey seamless and stress-free.
                </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <ServiceCard key={service.title} service={service} />
              ))}
            </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
