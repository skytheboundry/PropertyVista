import Image from 'next/image';
import {
  Search,
  PiggyBank,
  ShieldCheck,
  Headset,
  FileCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { PropertyCard } from '@/components/property-card';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getProperties } from '@/lib/mock-data';
import PropertyFilters from '@/components/property-filters';

export default async function Home() {
  const featuredProperties = await getProperties({ limit: 6 });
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
        <section className="relative h-[60vh] min-h-[400px] w-full">
          <Image
            src="https://picsum.photos/1800/800"
            alt="Hero image of a modern house"
            data-ai-hint="modern house exterior"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-white">
            <h1 className="font-headline text-4xl font-bold md:text-6xl">Find Your Dream Home</h1>
            <p className="mt-4 max-w-2xl text-lg text-gray-200">
              Discover the perfect property that fits your lifestyle and budget.
            </p>
            <div className="mt-8 w-full max-w-4xl px-4">
              <PropertyFilters />
            </div>
          </div>
        </section>

        <section id="properties" className="py-12 md:py-24">
          <div className="container mx-auto">
            <h2 className="mb-8 text-center font-headline text-3xl font-bold md:text-4xl">
              Featured Properties
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
            <div className="mt-12 text-center">
              <Button size="lg">View All Properties</Button>
            </div>
          </div>
        </section>
        
        <section id="map" className="bg-secondary py-12 md:py-24">
          <div className="container mx-auto">
            <h2 className="mb-8 text-center font-headline text-3xl font-bold md:text-4xl">
              Explore Properties on Map
            </h2>
            <Card className="overflow-hidden">
                <div className="relative h-[500px] w-full">
                    <Image
                        src="https://picsum.photos/1200/500"
                        alt="Map of properties"
                        fill
                        className="object-cover"
                        data-ai-hint="city map"
                    />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="relative z-10 flex h-full items-center justify-center p-4">
                        <div className="w-full max-w-md">
                             <div className="relative">
                                <Input placeholder="Search by location, city, or address..." className="h-12 rounded-full border-2 border-transparent bg-white/90 pr-12 text-lg text-foreground backdrop-blur-sm focus:border-primary" />
                                <Button size="icon" className="absolute right-1.5 top-1.5 h-9 w-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                                    <Search className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
          </div>
        </section>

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
