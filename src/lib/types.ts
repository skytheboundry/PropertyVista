export type PropertyType = 'House' | 'Apartment' | 'Condo';

export interface Property {
  id: string;
  title: string;
  price: number;
  address: string;
  city: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // in sqft
  type: PropertyType;
  images: string[];
  description: string;
  keyFeatures: string[];
}
