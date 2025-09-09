
import { NextResponse } from 'next/server';
import { addProperty } from '@/lib/mock-data';
import type { NewProperty } from '@/lib/types';
import { getAuth } from 'firebase-admin/auth';
import { getApps } from 'firebase-admin/app';

const getUserIdFromToken = async (request: Request): Promise<string | null> => {
    const authorization = request.headers.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            // Ensure the admin app is initialized before calling getAuth
            if (getApps().length === 0) {
                 // In a real app, you'd initialize this with service account credentials
                 // For this environment, we assume it's initialized elsewhere
                 return null;
            }
            const adminApp = getApps().find(app => app.name === 'admin');
             if (!adminApp) {
                console.error("Admin app not initialized");
                return null;
            }
            const decodedToken = await getAuth(adminApp).verifyIdToken(idToken);
            return decodedToken.uid;
        } catch (error) {
            console.error('Error verifying token:', error);
            return null;
        }
    }
    return null;
};

export async function POST(request: Request) {
  const userId = await getUserIdFromToken(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const propertyData = (await request.json()) as Omit<NewProperty, 'userId'>;

    // Basic validation
    if (!propertyData || !propertyData.title || !propertyData.price) {
      return NextResponse.json({ error: 'Missing required property fields.' }, { status: 400 });
    }

    const newPropertyData: NewProperty = {
      ...propertyData,
      userId: userId,
    };

    const newPropertyId = await addProperty(newPropertyData);

    return NextResponse.json({ message: 'Property registered successfully', id: newPropertyId }, { status: 201 });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to register property.', details: error.message }, { status: 500 });
  }
}
