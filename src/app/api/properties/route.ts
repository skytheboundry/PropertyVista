
import { NextResponse } from 'next/server';
import { addProperty } from '@/lib/mock-data';
import type { NewProperty } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const propertyData = (await request.json()) as NewProperty;

    // Basic validation
    if (!propertyData || !propertyData.title || !propertyData.price || !propertyData.userId) {
      return NextResponse.json({ error: 'Missing required property fields.' }, { status: 400 });
    }

    const newPropertyId = await addProperty(propertyData);

    return NextResponse.json({ message: 'Property registered successfully', id: newPropertyId }, { status: 201 });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to register property.', details: error.message }, { status: 500 });
  }
}
