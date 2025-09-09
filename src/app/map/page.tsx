
'use client';

import Image from 'next/image';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, LocateFixed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function MapPage() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          toast({
            title: 'Location Found',
            description: 'Your location has been updated on the map.',
          });
        },
        (err) => {
          setError(err.message);
           toast({
            variant: 'destructive',
            title: 'Location Access Denied',
            description: 'Please enable location permissions in your browser settings.',
          });
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };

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
                    <div className="relative z-10 flex h-full flex-col items-center justify-center p-4">
                        <div className="w-full max-w-md space-y-4">
                             <div className="relative">
                                <Input placeholder="Search by location, city, or address..." className="h-12 rounded-full border-2 border-transparent bg-white/90 pr-12 text-lg text-foreground backdrop-blur-sm focus:border-primary" />
                                <Button size="icon" className="absolute right-1.5 top-1.5 h-9 w-9 rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
                                    <Search className="h-5 w-5" />
                                </Button>
                            </div>
                            <Button onClick={handleLocationRequest} variant="secondary" className="w-full h-12 rounded-full">
                                <LocateFixed className="mr-2" />
                                Use My Current Location
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
             {error && (
                <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            {location && !error && (
                <Alert className="mt-4">
                    <AlertTitle>Location</AlertTitle>
                    <AlertDescription>
                        Latitude: {location.latitude}, Longitude: {location.longitude}
                    </AlertDescription>
                </Alert>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
