import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getProperties } from '@/lib/mock-data';
import { PropertyCard } from '@/components/property-card';
import { Button } from '@/components/ui/button';

export default async function PropertiesPage() {
  const properties = await getProperties();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section id="properties" className="py-12 md:py-24">
          <div className="container mx-auto">
            <h2 className="mb-8 text-center font-headline text-3xl font-bold md:text-4xl">
              All Properties
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
            <div className="mt-12 text-center">
              <Button size="lg">Load More</Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
