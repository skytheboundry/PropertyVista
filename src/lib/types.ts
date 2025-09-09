

import type { LucideIcon } from 'lucide-react';

export type PropertyType = 'House' | 'Apartment' | 'Condo' | 'Land';
export type ListingType = 'Sale' | 'Rent';
export type Currency = 'USD' | 'INR';

export interface Property {
  id: string;
  userId: string;
  title: string;
  price: number;
  currency: Currency;
  address: string;
  city: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // in sqft
  propertyType: PropertyType;
  listingType?: ListingType;
  images: string[];
  description: string;
  keyFeatures: string[];
}

export interface Service {
    title: string;
    description: string;
    icon: string;
}

export interface Partner {
    title: string;
    description: string;
    icon: string;
}

export interface JobOpening {
    title: string;
    description: string;
    icon: string;
}

export interface NewProperty {
    userId: string;
    title: string;
    description: string;
    price: number;
    currency: Currency;
    address: string;
    city: string;
    bedrooms: number;
    bathrooms: number;
    area: number;
    propertyType: PropertyType;
    listingType: ListingType;
    keyFeatures: string[];
    contactNumber: string;
    images: string[];
}

export interface UserFormData {
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
    rechargeAmount: number;
}

export interface ServiceQuery {
    userId: string;
    serviceTitle: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    location: string;
    createdAt: string;
}

export interface RechargeFormData {
    rechargeAmount: number;
}

export interface ChatMessage {
  id: string;
  inquiryId: string;
  senderId: string; // 'agent' or user's UID
  text: string;
  timestamp: number;
}

export interface Inquiry {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: number;
  messages: { [messageId: string]: ChatMessage };
}
