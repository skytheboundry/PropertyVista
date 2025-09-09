import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getServices } from '@/lib/mock-data';
import { ServiceCard } from '@/components/service-card';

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
              {services.map((service) => (
                <ServiceCard key={service.title} service={service} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
