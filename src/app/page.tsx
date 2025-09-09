import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import PropertyFilters from '@/components/property-filters';

export default async function Home() {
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
      </main>
      <Footer />
    </div>
  );
}
