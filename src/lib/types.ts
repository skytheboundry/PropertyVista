

import type { LucideIcon } from 'lucide-react';
import type { User as AuthUser } from '@/context/auth-context';
import { z } from 'zod';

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
    id: string;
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
  conversationId: string;
  senderId: string; 
  text: string;
  timestamp: number;
  read: boolean;
}

export interface Inquiry {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: number;
  messages: { [messageId: string]: ChatMessage };
}

export interface ConversationParticipant {
    uid: string;
    displayName: string | null;
    photoURL: string | null;
}

export type ConversationType = 'inquiry' | 'support';

export interface Conversation {
    id: string;
    participantIds: string[];
    participants: ConversationParticipant[];
    lastMessage: ChatMessage | null;
    createdAt: number;
    updatedAt: number;
    propertyId: string | null;
    propertyTitle: string | null;
    messages: { [id: string]: ChatMessage };
    type: ConversationType;
}

export interface User {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    walletBalance: number;
    phoneNumber: string;
    role: 'admin' | 'user';
    gender?: 'Male' | 'Female' | 'Other';
    address?: string;
    city?: string;
    country?: string;
}

export const GenerateSupportGreetingInputSchema = z.object({
  userName: z.string().describe('The name of the user seeking support.'),
});
export type GenerateSupportGreetingInput = z.infer<typeof GenerateSupportGreetingInputSchema>;

export const GenerateSupportGreetingOutputSchema = z.object({
  greeting: z.string().describe('A friendly and welcoming greeting message.'),
});
export type GenerateSupportGreetingOutput = z.infer<typeof GenerateSupportGreetingOutputSchema>;
