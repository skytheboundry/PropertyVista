
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { Card } from './ui/card';
import { useState } from 'react';
import type { PropertyType } from '@/lib/types';

export default function PropertySearchHero() {
    const router = useRouter();
    const [location, setLocation] = useState('');
    const [propertyType, setPropertyType] = useState<PropertyType | 'All'>('All');
    const [priceRange, setPriceRange] = useState('All');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (location) params.set('location', location);
        if (propertyType !== 'All') params.set('type', propertyType);
        if (priceRange !== 'All') params.set('price', priceRange);
        
        router.push(`/properties?${params.toString()}`);
    };

  return (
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
             <Card className="p-4 bg-white/90 backdrop-blur-sm border-none shadow-2xl">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
                    <div className="lg:col-span-2">
                    <Input
                        placeholder="Search by location, city..."
                        className="h-12 bg-card text-foreground"
                         value={location}
                        onChange={(e) => setLocation(e.target.value)}
                    />
                    </div>
                    <Select value={propertyType} onValueChange={(value) => setPropertyType(value as PropertyType | 'All')}>
                    <SelectTrigger className="h-12 bg-card text-foreground">
                        <SelectValue placeholder="Property Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">All Types</SelectItem>
                        <SelectItem value="House">House</SelectItem>
                        <SelectItem value="Apartment">Apartment</SelectItem>
                        <SelectItem value="Condo">Condo</SelectItem>
                        <SelectItem value="Land">Land</SelectItem>
                    </SelectContent>
                    </Select>
                    <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger className="h-12 bg-card text-foreground">
                        <SelectValue placeholder="Price Range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="All">Any Price</SelectItem>
                        <SelectItem value="0-500000">$0 - $500,000</SelectItem>
                        <SelectItem value="500001-1000000">$500,001 - $1,000,000</SelectItem>
                        <SelectItem value="1000001-2000000">$1,000,001 - $2,000,000</SelectItem>
                        <SelectItem value="2000001">$2,000,001+</SelectItem>
                    </SelectContent>
                    </Select>
                    <Button size="lg" type="submit" className="h-12 w-full">
                    <Search className="mr-2 h-4 w-4" />
                    Search
                    </Button>
                </form>
            </Card>
        </div>
      </div>
    </section>
  );
}
