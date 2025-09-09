
import { NextResponse } from 'next/server';
import { addProperty } from '@/lib/mock-data';
import type { NewProperty } from '@/lib/types';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { credential } from 'firebase-admin';

// Initialize Firebase Admin SDK
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

const adminApp: App =
  getApps().find((app) => app.name === 'admin') ||
  initializeApp(
    {
      credential: credential.cert(serviceAccount!),
    },
    'admin'
  );


const getUserIdFromToken = async (request: Request): Promise<string | null> => {
    const authorization = request.headers.get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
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
