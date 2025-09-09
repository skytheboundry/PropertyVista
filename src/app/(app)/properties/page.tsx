
'use client';

import { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getProperties } from '@/lib/mock-data';
import { PropertyCard } from '@/components/property-card';
import PropertyFilters from '@/components/property-filters';
import type { Property, PropertyType } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';

const ITEMS_PER_PAGE = 20;

function PropertiesContent() {
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [currentFilters, setCurrentFilters] = useState({
    location: searchParams.get('location') || '',
    propertyType: (searchParams.get('type') as PropertyType | 'All') || 'All',
    priceRange: searchParams.get('price') || 'All',
  });
  const [randomImageId, setRandomImageId] = useState<number | null>(null);

  useEffect(() => {
    setRandomImageId(Math.floor(Math.random() * 1000));
  }, []);

  const observer = useRef<IntersectionObserver>();

  const fetchProperties = useCallback(async (filters: typeof currentFilters, pageNum: number) => {
    setLoading(true);
    const newProps = await getProperties({ ...filters, limit: ITEMS_PER_PAGE, page: pageNum });
    
    if (pageNum === 1) {
      setProperties(newProps);
    } else {
      setProperties(prev => [...prev, ...newProps]);
    }
    
    if (newProps.length < ITEMS_PER_PAGE) {
      setHasMore(false);
    } else {
      setHasMore(true);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const initialFilters = {
        location: searchParams.get('location') || '',
        propertyType: (searchParams.get('type') as PropertyType | 'All') || 'All',
        priceRange: searchParams.get('price') || 'All'
    };
    setCurrentFilters(initialFilters);
    setPage(1);
    fetchProperties(initialFilters, 1);
  }, [searchParams, fetchProperties]);

  const lastPropertyElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => {
            const nextPage = prevPage + 1;
            fetchProperties(currentFilters, nextPage);
            return nextPage;
        });
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore, fetchProperties, currentFilters]);


  const handleSearch = (filters: {
    location: string;
    propertyType: PropertyType | 'All';
    priceRange: string;
  }) => {
    setCurrentFilters(filters);
    setPage(1);
    setProperties([]);
    setHasMore(true);
    fetchProperties(filters, 1);
  };
  
  return (
    <main className="flex-1 bg-secondary">
       <section className="relative w-full py-20">
          {randomImageId !== null && (
            <Image
              src={`https://picsum.photos/1800/400?random=${randomImageId}`}
              alt="Properties background"
              data-ai-hint="cityscape buildings"
              fill
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative z-10 container mx-auto">
            <div className="text-center text-white">
              <h1 className="font-headline text-4xl font-bold md:text-5xl">
                Find Your Perfect Property
              </h1>
              <p className="mt-2 max-w-xl mx-auto">
                Use the filters below to browse our extensive collection of listings and find the home that's right for you.
              </p>
            </div>
          </div>
        </section>

      <section id="properties" className="py-12 md:py-16 -mt-24 relative z-20">
        <div className="container mx-auto">
          <div className="mb-10">
            <PropertyFilters onSearch={handleSearch} />
          </div>

          {(loading && page === 1) ? (
              <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
              </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {properties.map((property, index) => {
                  if (properties.length === index + 1) {
                    return <div ref={lastPropertyElementRef} key={property.id}><PropertyCard property={property} /></div>
                  }
                  return <PropertyCard key={property.id} property={property} />
                })}
              </div>
              {loading && page > 1 && (
                  <div className="flex justify-center items-center pt-10">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  </div>
              )}
              {properties.length === 0 && !loading && (
                  <div className="text-center py-16">
                      <p className="text-lg text-muted-foreground">No properties match your criteria.</p>
                  </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}


export default function PropertiesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <Suspense fallback={<div>Loading...</div>}>
        <PropertiesContent />
      </Suspense>
      <Footer />
    </div>
  );
}
