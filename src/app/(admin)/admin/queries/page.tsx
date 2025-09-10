
'use client';

import { useEffect, useState } from 'react';
import { getServiceQueries } from '@/lib/mock-data';
import type { ServiceQuery } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';

export default function AdminQueriesPage() {
    const [queries, setQueries] = useState<ServiceQuery[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchQueries() {
            setLoading(true);
            const allQueries = await getServiceQueries();
            setQueries(allQueries);
            setLoading(false);
        }
        fetchQueries();
    }, []);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-8">Service Queries</h1>
            <Card>
                <CardHeader>
                    <CardTitle>All Submitted Queries</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                         <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-16 w-16 animate-spin text-primary" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead>Message</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {queries.map((query, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{format(new Date(query.createdAt), 'PPpp')}</TableCell>
                                        <TableCell>
                                            <Badge>{query.serviceTitle}</Badge>
                                        </TableCell>
                                        <TableCell>{query.name}</TableCell>
                                        <TableCell>{query.email}</TableCell>
                                        <TableCell>{query.phone}</TableCell>
                                        <TableCell>{query.location}</TableCell>
                                        <TableCell className="max-w-xs truncate">{query.message}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                     {queries.length === 0 && !loading && (
                        <div className="text-center py-10">
                            <p className="text-muted-foreground">No queries have been submitted yet.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
