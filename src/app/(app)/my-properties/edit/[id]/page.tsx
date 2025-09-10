
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { getPropertyById } from '@/lib/mock-data';
import type { Property } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import EditPropertyForm from '@/components/edit-property-form';
import { Loader2, Edit } from 'lucide-react';

export default function EditPropertyPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || authLoading) return;

    async function fetchProperty() {
      setLoading(true);
      const propData = await getPropertyById(id);

      if (!propData) {
        setError("Property not found.");
        setLoading(false);
        return;
      }

      if (!user || user.uid !== propData.userId) {
        setError("You are not authorized to edit this property.");
        // Optional: Redirect after a delay
        setTimeout(() => router.push('/my-properties'), 3000);
        setLoading(false);
        return;
      }

      setProperty(propData);
      setLoading(false);
    }

    fetchProperty();
  }, [id, user, authLoading, router]);

  if (loading || authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-4xl py-12">
            <div className="text-center mb-10">
                <Edit className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Edit Your Property
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground">
                    Update the details of your property listing below.
                </p>
            </div>
          {error ? (
            <div className="text-center text-red-500 font-bold">{error}</div>
          ) : property ? (
            <EditPropertyForm property={property} />
          ) : (
             <div className="text-center text-muted-foreground">Could not load property data.</div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
