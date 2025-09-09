
import { NextResponse } from 'next/server';
import { updateProperty, deleteProperty, getPropertyById } from '@/lib/mock-data';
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


type RouteParams = {
    params: {
        id: string;
    }
}

export async function PUT(request: Request, { params }: RouteParams) {
    const { id } = params;
    const userId = await getUserIdFromToken(request);

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const updates = (await request.json()) as Partial<NewProperty>;

        if (!id) {
            return NextResponse.json({ error: 'Property ID is required.' }, { status: 400 });
        }

        const existingProperty = await getPropertyById(id);
        if (!existingProperty) {
            return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
        }

        if(existingProperty.userId !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await updateProperty(id, updates);

        return NextResponse.json({ message: `Property ${id} updated successfully` }, { status: 200 });

    } catch (error: any) {
        console.error(`API Error updating property ${id}:`, error);
        return NextResponse.json({ error: 'Failed to update property.', details: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: RouteParams) {
    const { id } = params;
    const userId = await getUserIdFromToken(request);
     if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        if (!id) {
            return NextResponse.json({ error: 'Property ID is required.' }, { status: 400 });
        }

        const existingProperty = await getPropertyById(id);
        if (!existingProperty) {
            return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
        }
        
        if(existingProperty.userId !== userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await deleteProperty(id);

        return NextResponse.json({ message: `Property ${id} deleted successfully` }, { status: 200 });

    } catch (error: any) {
        console.error(`API Error deleting property ${id}:`, error);
        return NextResponse.json({ error: 'Failed to delete property.', details: error.message }, { status: 500 });
    }
}
