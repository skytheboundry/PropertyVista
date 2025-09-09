'use client';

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

export default function PropertyFilters() {
  return (
    <Card className="p-4 bg-white/90 backdrop-blur-sm border-none shadow-2xl">
      <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
        <div className="lg:col-span-2">
          <Input
            placeholder="Search by location, city..."
            className="h-12"
          />
        </div>
        <Select>
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Property Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="house">House</SelectItem>
            <SelectItem value="apartment">Apartment</SelectItem>
            <SelectItem value="condo">Condo</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="h-12">
            <SelectValue placeholder="Price Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0-500000">$0 - $500,000</SelectItem>
            <SelectItem value="500000-1000000">$500,000 - $1,000,000</SelectItem>
            <SelectItem value="1000000+">$1,000,000+</SelectItem>
          </SelectContent>
        </Select>
        <Button size="lg" className="h-12 w-full">
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>
      </form>
    </Card>
  );
}
