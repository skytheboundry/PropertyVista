
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/auth-context';
import { getProperties, deleteProperty } from '@/lib/mock-data';
import type { Property } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Home, PlusCircle, Trash2, Edit, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const currencySymbols = {
    USD: '$',
    INR: '₹',
};

export default function MyPropertiesPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        
        async function fetchProperties() {
            setLoading(true);
            const userProperties = await getProperties({ userId: user.uid });
            setProperties(userProperties);
            setLoading(false);
        }

        fetchProperties();
    }, [user]);

    const handleDelete = async (propertyId: string) => {
        if (!user) return;

        try {
            // Using API route for deletion to enforce ownership check
            const response = await fetch(`/api/properties/${propertyId}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.uid }) // Send userId for server-side validation
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete property');
            }
            
            setProperties(prev => prev.filter(p => p.id !== propertyId));
            toast({
                title: 'Success',
                description: 'Property deleted successfully.',
            });
        } catch (error: any) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.message || 'Could not delete property.',
            });
        }
    };
    
    return (
        <div className="flex min-h-screen flex-col bg-secondary">
            <Header />
            <main className="flex-1 py-12">
                <div className="container mx-auto max-w-6xl">
                    <div className="flex justify-between items-center mb-8">
                        <div className="text-center md:text-left">
                             <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl flex items-center gap-4">
                                <Home className="h-10 w-10 text-primary" />
                                My Properties
                            </h1>
                            <p className="mt-3 text-lg leading-8 text-muted-foreground">
                                Manage your property listings.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href="/register-property">
                                <PlusCircle className="mr-2"/>
                                Add New Property
                            </Link>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-16 w-16 animate-spin text-primary" />
                        </div>
                    ) : properties.length === 0 ? (
                        <Card className="text-center py-20">
                            <CardContent>
                                <p className="text-lg text-muted-foreground">You haven't listed any properties yet.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {properties.map(property => {
                                const currencySymbol = currencySymbols[property.currency] || '$';
                                return (
                                    <Card key={property.id} className="flex flex-col">
                                        <CardHeader className="p-0">
                                            <div className="relative h-56 w-full">
                                                <Image
                                                    src={property.images[0]}
                                                    alt={property.title}
                                                    layout="fill"
                                                    objectFit="cover"
                                                    className="rounded-t-lg"
                                                />
                                                <Badge className="absolute top-3 right-3">{property.listingType === 'Sale' ? 'FOR SALE' : 'FOR RENT'}</Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-4 flex-1">
                                            <CardTitle className="text-xl hover:text-primary">
                                                <Link href={`/properties/${property.id}`}>
                                                   {property.title}
                                                </Link>
                                            </CardTitle>
                                            <p className="text-2xl font-bold text-primary mt-2">
                                                {currencySymbol}{property.price.toLocaleString()}
                                            </p>
                                        </CardContent>
                                        <CardFooter className="p-4 border-t">
                                            <div className="flex w-full justify-end gap-2">
                                                <Button variant="outline" size="icon" asChild>
                                                    <Link href={`/my-properties/edit/${property.id}`}><Edit /></Link>
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="icon"><Trash2 /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete your property listing.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDelete(property.id)}>
                                                                Delete
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </CardFooter>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}

