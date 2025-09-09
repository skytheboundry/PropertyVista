
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getProperties, getServices } from '@/lib/mock-data';
import { PropertyCard } from '@/components/property-card';
import { ArrowRight } from 'lucide-react';
import PropertySearchHero from '@/components/property-search-hero';
import { ServiceCard } from '@/components/service-card';

export default async function Home() {
  const featuredProperties = await getProperties({ limit: 6 });
  const services = await getServices();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PropertySearchHero />

        <section id="featured-properties" className="py-12 md:py-24">
          <div className="container mx-auto">
            <div className="text-center">
              <h2 className="font-headline text-3xl font-bold md:text-4xl">
                Featured Properties
              </h2>
              <p className="mt-2 text-muted-foreground">
                Discover our handpicked selection of premier properties.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
            <div className="mt-12 text-center">
              <Button asChild size="lg">
                <Link href="/properties">
                  View All Properties <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="services" className="bg-secondary py-12 md:py-24">
          <div className="container mx-auto">
            <div className="text-center">
              <h2 className="mb-8 text-center font-headline text-3xl font-bold md:text-4xl">
                Our Services
              </h2>
              <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
                We offer a complete suite of real estate services to make your journey seamless and stress-free.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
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
