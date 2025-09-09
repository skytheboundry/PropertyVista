
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, User } from '@/context/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { getAllUsers, startOrGetConversation } from '@/lib/mock-data';
import type { ConversationParticipant } from '@/lib/types';
import { Users, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function UsersPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        
        async function fetchUsers() {
            setLoading(true);
            const allUsers = await getAllUsers(user.uid);
            setUsers(allUsers);
            setLoading(false);
        }

        fetchUsers();
    }, [user]);

    const handleStartChat = async (otherUser: User) => {
        if (!user) {
            toast({
                variant: 'destructive',
                title: 'Not Logged In',
                description: 'You must be logged in to start a chat.',
            });
            return;
        }

        const currentUserParticipant: ConversationParticipant = {
            uid: user.uid,
            displayName: user.displayName,
            photoURL: user.photoURL,
        };

        const otherUserParticipant: ConversationParticipant = {
            uid: otherUser.uid,
            displayName: otherUser.displayName,
            photoURL: otherUser.photoURL,
        };
        
        const conversationId = await startOrGetConversation(currentUserParticipant, otherUserParticipant);
        router.push(`/messages/${conversationId}`);
    };

    const getInitials = (name: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    return (
        <div className="flex min-h-screen flex-col bg-secondary">
            <Header />
            <main className="flex-1 py-12">
                <div className="container mx-auto max-w-4xl">
                     <div className="text-center mb-12">
                        <Users className="mx-auto h-12 w-12 text-primary" />
                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                            All Users
                        </h1>
                        <p className="mt-3 text-lg leading-8 text-muted-foreground">
                            Find and start a conversation with anyone on the platform.
                        </p>
                    </div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Select a user to chat with</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <p>Loading users...</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {users.map(u => (
                                        <Card key={u.uid} className="p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <Avatar>
                                                    <AvatarImage src={u.photoURL || undefined} />
                                                    <AvatarFallback>{getInitials(u.displayName)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-semibold">{u.displayName}</p>
                                                    <p className="text-sm text-muted-foreground">{u.email}</p>
                                                </div>
                                            </div>
                                            <Button size="icon" variant="ghost" onClick={() => handleStartChat(u)}>
                                                <MessageSquare className="h-5 w-5" />
                                            </Button>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}
