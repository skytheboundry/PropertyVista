
'use client';

import Image from 'next/image';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, LocateFixed, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';

export default function MapPage() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<PermissionState | null>(null);
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // Check for geolocation permission status on load
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((status) => {
        setPermissionStatus(status.state);
        if (status.state === 'prompt') {
            setShowPermissionDialog(true);
        }
        status.onchange = () => {
          setPermissionStatus(status.state);
        };
      });
    }
  }, []);

  const handleLocationRequest = () => {
    setLoading(true);
    setError(null);
    setShowPermissionDialog(false);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          
          try {
            // Using a free reverse geocoding API
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            
            const city = data.address.city || data.address.town || data.address.village || '';
            
            if (city) {
                toast({
                    title: 'Location Found',
                    description: `Searching for properties in ${city}.`,
                });
                router.push(`/properties?location=${encodeURIComponent(city)}`);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Could Not Find City',
                    description: 'We were unable to determine your city from your location.',
                });
            }

          } catch (apiError) {
             toast({
                variant: 'destructive',
                title: 'Could Not Fetch Location Details',
                description: 'There was an error finding details for your location.',
            });
          } finally {
            setLoading(false);
          }
        },
        (err) => {
          setError(err.message);
           toast({
            variant: 'destructive',
            title: 'Location Access Denied',
            description: 'Please enable location permissions in your browser settings.',
          });
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'Geolocation is not supported by this browser.',
      });
      setLoading(false);
    }
  };

  const openPermissionDialog = () => {
      if (permissionStatus === 'denied') {
          alert("You have previously denied location permissions. Please enable them in your browser settings to use this feature.");
      } else {
          setShowPermissionDialog(true);
      }
  }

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
                            <Button onClick={permissionStatus === 'granted' ? handleLocationRequest : openPermissionDialog} variant="secondary" className="w-full h-12 rounded-full" disabled={loading}>
                                {loading ? (
                                    <Loader2 className="mr-2 animate-spin" />
                                ) : (
                                    <LocateFixed className="mr-2" />
                                )}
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
                    <AlertTitle>Your Current Location</AlertTitle>
                    <AlertDescription>
                        Latitude: {location.latitude.toFixed(4)}, Longitude: {location.longitude.toFixed(4)}
                    </AlertDescription>
                </Alert>
            )}
          </div>
        </section>
      </main>
      <Footer />

       <AlertDialog open={showPermissionDialog} onOpenChange={setShowPermissionDialog}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Enable Location Services</AlertDialogTitle>
                    <AlertDialogDescription>
                        To help you find properties nearby, please allow us to access your location. We will only use this information to search for listings in your area.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setShowPermissionDialog(false)}>
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={handleLocationRequest}>
                        Allow Access
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
