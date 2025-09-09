
'use client';

import { Suspense, useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getProperties } from '@/lib/mock-data';
import { PropertyCard } from '@/components/property-card';
import { Button } from '@/components/ui/button';
import PropertyFilters from '@/components/property-filters';
import type { Property, PropertyType, ListingType } from '@/lib/types';
import { Loader2 } from 'lucide-react';

function PropertiesContent() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      const props = await getProperties();
      setProperties(props);
      // We will filter based on the callback, so initially show all.
      setFilteredProperties(props); 
      setLoading(false);
    };
    fetchProperties();
  }, []);

  const handleFilterChange = (filters: {
    location: string;
    propertyType: PropertyType | 'All';
    priceRange: string;
  }) => {
    let tempProperties = [...properties];

    if (filters.location) {
      tempProperties = tempProperties.filter(p => 
        p.address.toLowerCase().includes(filters.location.toLowerCase()) ||
        p.city.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.propertyType !== 'All') {
      tempProperties = tempProperties.filter(p => p.type === filters.propertyType);
    }
    
    if (filters.priceRange && filters.priceRange !== 'All') {
      const [min, max] = filters.priceRange.split('-').map(Number);
      tempProperties = tempProperties.filter(p => {
        if (max) {
          return p.price >= min && p.price <= max;
        }
        return p.price >= min;
      });
    }

    setFilteredProperties(tempProperties);
  };
  
  return (
    <main className="flex-1 bg-secondary">
      <section id="properties" className="py-12 md:py-16">
        <div className="container mx-auto">
          <div className="text-center">
            <h1 className="font-headline text-4xl font-bold md:text-5xl">
              Find Your Perfect Property
            </h1>
            <p className="mt-2 text-muted-foreground max-w-xl mx-auto">
              Use the filters below to browse our extensive collection of listings and find the home that's right for you.
            </p>
          </div>
          <div className="my-10">
            <PropertyFilters onFilterChange={handleFilterChange} />
          </div>

          {loading ? (
              <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
              </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
              {filteredProperties.length === 0 && (
                  <div className="text-center py-16">
                      <p className="text-lg text-muted-foreground">No properties match your criteria.</p>
                  </div>
              )}
              {filteredProperties.length > 0 && (
                  <div className="mt-12 text-center">
                  <Button size="lg">Load More</Button>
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
