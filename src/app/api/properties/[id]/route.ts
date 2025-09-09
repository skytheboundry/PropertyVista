
import { NextResponse } from 'next/server';
import { updateProperty, deleteProperty, getPropertyById } from '@/lib/mock-data';
import type { NewProperty } from '@/lib/types';

type RouteParams = {
    params: {
        id: string;
    }
}

// A helper function to get the user ID from the request body or query params
async function getUserId(request: Request): Promise<string | null> {
    try {
        const body = await request.clone().json();
        return body.userId || null;
    } catch (e) {
        // Not a JSON body, maybe it's in the query params for a GET request
        const { searchParams } = new URL(request.url)
        return searchParams.get('userId')
    }
}


export async function PUT(request: Request, { params }: RouteParams) {
    const { id } = params;
    
    try {
        const updates = (await request.json()) as Partial<NewProperty> & { userId: string };

        if (!id) {
            return NextResponse.json({ error: 'Property ID is required.' }, { status: 400 });
        }
        
        if (!updates.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const existingProperty = await getPropertyById(id);
        if (!existingProperty) {
            return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
        }

        if(existingProperty.userId !== updates.userId) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // remove userId from updates object before passing to updateProperty
        const { userId, ...updateData } = updates;

        await updateProperty(id, updateData);

        return NextResponse.json({ message: `Property ${id} updated successfully` }, { status: 200 });

    } catch (error: any) {
        console.error(`API Error updating property ${id}:`, error);
        return NextResponse.json({ error: 'Failed to update property.', details: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: RouteParams) {
    const { id } = params;
    const userId = await getUserId(request);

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
