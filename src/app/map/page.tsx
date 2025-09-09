import Image from 'next/image';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export default function MapPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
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
      </main>
      <Footer />
    </div>
  );
}
