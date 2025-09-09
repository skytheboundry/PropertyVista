
import { NextResponse } from 'next/server';
import { updateProperty, deleteProperty, getPropertyById } from '@/lib/mock-data';
import type { NewProperty } from '@/lib/types';

type RouteParams = {
    params: {
        id: string;
    }
}

export async function PUT(request: Request, { params }: RouteParams) {
    const { id } = params;
    try {
        const updates = (await request.json()) as Partial<NewProperty>;

        if (!id) {
            return NextResponse.json({ error: 'Property ID is required.' }, { status: 400 });
        }

        const existingProperty = await getPropertyById(id);
        if (!existingProperty) {
            return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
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
    try {
        if (!id) {
            return NextResponse.json({ error: 'Property ID is required.' }, { status: 400 });
        }

        const existingProperty = await getPropertyById(id);
        if (!existingProperty) {
            return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
        }

        await deleteProperty(id);

        return NextResponse.json({ message: `Property ${id} deleted successfully` }, { status: 200 });

    } catch (error: any) {
        console.error(`API Error deleting property ${id}:`, error);
        return NextResponse.json({ error: 'Failed to delete property.', details: error.message }, { status: 500 });
    }
}
