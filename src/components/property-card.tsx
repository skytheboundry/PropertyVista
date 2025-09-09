
import Image from 'next/image';
import Link from 'next/link';
import { BedDouble, Bath, LandPlot, MapPin } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Property } from '@/lib/types';

interface PropertyCardProps {
  property: Property;
}

const currencySymbols = {
    USD: '$',
    INR: '₹',
};

export function PropertyCard({ property }: PropertyCardProps) {
  const currencySymbol = currencySymbols[property.currency] || '$';
  return (
    <Link href={`/properties/${property.id}`} className="group block">
      <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-56 w-full">
            <Image
              src={property.images[0]}
              alt={`Image of ${property.title}`}
              data-ai-hint="house exterior"
              width={400}
              height={224}
              className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
            />
            <Badge className="absolute top-3 right-3 bg-accent text-accent-foreground">{ property.listingType === 'Rent' ? 'FOR RENT' : 'FOR SALE'}</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <p className="text-2xl font-bold text-primary">
            {currencySymbol}{property.price.toLocaleString()} { property.listingType === 'Rent' && <span className="text-lg font-normal text-muted-foreground">/ month</span>}
          </p>
          <CardTitle className="mt-2 truncate text-xl">{property.title}</CardTitle>
          <CardDescription className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{property.address}</span>
          </CardDescription>
        </CardContent>
        <CardFooter className="p-4 pt-0 text-sm text-muted-foreground">
          <div className="flex w-full justify-between">
            <div className="flex items-center gap-2">
              <BedDouble className="h-5 w-5 text-primary" />
              <span>{property.bedrooms} Beds</span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="h-5 w-5 text-primary" />
              <span>{property.bathrooms} Baths</span>
            </div>
            <div className="flex items-center gap-2">
              <LandPlot className="h-5 w-5 text-primary" />
              <span>{property.area.toLocaleString()} sqft</span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
