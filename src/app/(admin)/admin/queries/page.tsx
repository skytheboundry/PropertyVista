
'use client';

import { useEffect, useState } from 'react';
import { getServiceQueries, getUserById, startOrGetSupportConversation } from '@/lib/mock-data';
import type { ServiceQuery, ConversationParticipant } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Loader2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function AdminQueriesPage() {
    const [queries, setQueries] = useState<ServiceQuery[]>([]);
    const [loading, setLoading] = useState(true);
    const [chatLoading, setChatLoading] = useState<string | null>(null);
    const { user: adminUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        async function fetchQueries() {
            setLoading(true);
            const allQueries = await getServiceQueries();
            setQueries(allQueries);
            setLoading(false);
        }
        fetchQueries();
    }, []);

    const handleStartChat = async (query: ServiceQuery) => {
        setChatLoading(query.id);
        if (!adminUser) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in as an admin.',
            });
            setChatLoading(null);
            return;
        }

        try {
            const queryUser = await getUserById(query.userId);
            if (!queryUser) {
                throw new Error("Could not find the user associated with this query.");
            }
            
            const userParticipant: ConversationParticipant = {
                uid: queryUser.uid,
                displayName: queryUser.displayName,
                photoURL: queryUser.photoURL || null,
            };

            const adminParticipant: ConversationParticipant = {
                uid: adminUser.uid,
                displayName: adminUser.displayName,
                photoURL: adminUser.photoURL || null,
            };
            
            const conversationId = await startOrGetSupportConversation(userParticipant, adminParticipant, `Query: ${query.serviceTitle}`);
            
            router.push(`/admin/support/${conversationId}`);

        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Failed to start chat',
                description: error.message,
            });
            setChatLoading(null);
        }
    }

    return (
        <div>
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
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {queries.map((query, index) => (
                                    <TableRow key={`${query.id}-${index}`}>
                                        <TableCell>{format(new Date(query.createdAt), 'PPpp')}</TableCell>
                                        <TableCell>
                                            <Badge>{query.serviceTitle}</Badge>
                                        </TableCell>
                                        <TableCell>{query.name}</TableCell>
                                        <TableCell>{query.email}</TableCell>
                                        <TableCell>{query.phone}</TableCell>
                                        <TableCell>{query.location}</TableCell>
                                        <TableCell className="max-w-xs truncate">{query.message}</TableCell>
                                        <TableCell className="text-right">
                                            <Button 
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleStartChat(query)}
                                                disabled={chatLoading === query.id}
                                            >
                                                {chatLoading === query.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <MessageSquare className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </TableCell>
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

    
