
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getUserById, getProperties, getServiceQueries } from '@/lib/mock-data';
import type { User, Property, ServiceQuery } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Mail, Phone, Wallet, Home, HelpCircle, User as UserIcon, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PropertyCard } from '@/components/property-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';

export default function UserDetailPage() {
    const params = useParams();
    const userId = params.id as string;
    const [user, setUser] = useState<User | null>(null);
    const [properties, setProperties] = useState<Property[]>([]);
    const [queries, setQueries] = useState<ServiceQuery[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) return;

        async function fetchUserData() {
            setLoading(true);
            const [userData, userProperties, userQueries] = await Promise.all([
                getUserById(userId),
                getProperties({ userId }),
                getServiceQueries({ userId })
            ]);
            setUser(userData);
            setProperties(userProperties);
            setQueries(userQueries);
            setLoading(false);
        }

        fetchUserData();
    }, [userId]);

    const getInitials = (name: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-16 w-16 animate-spin" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="p-8">
                <h1 className="text-2xl font-bold">User not found</h1>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-6">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || ''} />
                            <AvatarFallback className="text-3xl">{getInitials(user.displayName)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-3xl">{user.displayName}</CardTitle>
                            <CardDescription>
                                <Badge variant={user.role === 'admin' ? 'destructive' : 'outline'}>{user.role}</Badge>
                            </CardDescription>
                             <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4"/>
                                    <span>{user.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4"/>
                                    <span>{user.phoneNumber}</span>
                                </div>
                                {user.gender && (
                                    <div className="flex items-center gap-2">
                                        <UserIcon className="h-4 w-4"/>
                                        <span>{user.gender}</span>
                                    </div>
                                )}
                                {user.address && (
                                     <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4"/>
                                        <span>{user.address}, {user.city}, {user.country}</span>
                                    </div>
                                )}
                             </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                     <Card className="mt-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Wallet className="h-5 w-5"/>
                                Wallet Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">₹{user.walletBalance.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">Current balance</p>
                        </CardContent>
                     </Card>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <Home className="h-6 w-6" />
                       Listed Properties ({properties.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {properties.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {properties.map(prop => (
                                <PropertyCard key={prop.id} property={prop} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground">This user has not listed any properties.</p>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <HelpCircle className="h-6 w-6" />
                       Service Queries ({queries.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                     {queries.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Message</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {queries.map(query => (
                                    <TableRow key={query.id}>
                                        <TableCell>{format(new Date(query.createdAt), 'PP')}</TableCell>
                                        <TableCell><Badge>{query.serviceTitle}</Badge></TableCell>
                                        <TableCell>{query.location}</TableCell>
                                        <TableCell className="max-w-md truncate">{query.message}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-muted-foreground">This user has not submitted any service queries.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    )

}
