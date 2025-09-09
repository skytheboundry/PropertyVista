
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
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
import { Card } from '@/components/ui/card';
import type { PropertyType } from '@/lib/types';
import { debounce } from 'lodash';

interface PropertyFiltersProps {
    onFilterChange: (filters: { 
        location: string; 
        propertyType: PropertyType | 'All';
        priceRange: string;
    }) => void;
}

export default function PropertyFilters({ onFilterChange }: PropertyFiltersProps) {
  const searchParams = useSearchParams();
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [propertyType, setPropertyType] = useState<PropertyType | 'All'>((searchParams.get('type') as PropertyType) || 'All');
  const [priceRange, setPriceRange] = useState(searchParams.get('price') || 'All');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFilterChange = useCallback(
    debounce((filters) => onFilterChange(filters), 500),
    [onFilterChange]
  );

  useEffect(() => {
    debouncedFilterChange({ location, propertyType, priceRange });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, propertyType, priceRange]);
  
  return (
    <Card className="p-4 bg-background shadow-lg border-none">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        <div className="lg:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
                placeholder="Search by location, city..."
                className="h-12 bg-card pl-10"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
        <Select value={propertyType} onValueChange={(value) => setPropertyType(value as PropertyType | 'All')}>
          <SelectTrigger className="h-12 bg-card">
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
          <SelectTrigger className="h-12 bg-card">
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
      </div>
    </Card>
  );
}
