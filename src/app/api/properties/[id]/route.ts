
import { NextResponse } from 'next/server';
import { updateProperty, deleteProperty, getPropertyById } from '@/lib/mock-data';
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
