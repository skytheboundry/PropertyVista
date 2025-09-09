
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth, User } from '@/context/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getUserConversations } from '@/lib/mock-data';
import type { Conversation } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MessagesPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        
        async function fetchConversations() {
            setLoading(true);
            const userConvos = await getUserConversations(user.uid);
            setConversations(userConvos);
            setLoading(false);
        }

        fetchConversations();
    }, [user]);

    const getOtherParticipant = (convo: Conversation) => {
        return convo.participants.find(p => p.uid !== user?.uid);
    }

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
                        <MessageSquare className="mx-auto h-12 w-12 text-primary" />
                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                            Your Messages
                        </h1>
                        <p className="mt-3 text-lg leading-8 text-muted-foreground">
                            All your conversations in one place.
                        </p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Conversations</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <p>Loading conversations...</p>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-10">
                                    <p className="text-muted-foreground mb-4">You have no messages.</p>
                                    <Button asChild>
                                        <Link href="/users">
                                            <Users className="mr-2" /> Start a new conversation
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <ul className="divide-y">
                                    {conversations.map(convo => {
                                        const otherParticipant = getOtherParticipant(convo);
                                        return (
                                            <li key={convo.id}>
                                                <Link href={`/messages/${convo.id}`} className="block p-4 hover:bg-muted">
                                                    <div className="flex items-center gap-4">
                                                        <Avatar>
                                                            <AvatarImage src={otherParticipant?.photoURL || undefined} />
                                                            <AvatarFallback>{getInitials(otherParticipant?.displayName || null)}</AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <div className="flex justify-between">
                                                                <p className="font-semibold">{otherParticipant?.displayName || 'Unknown User'}</p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    {convo.updatedAt && formatDistanceToNow(new Date(convo.updatedAt), { addSuffix: true })}
                                                                </p>
                                                            </div>
                                                            <p className="text-sm text-muted-foreground truncate">
                                                                {convo.lastMessage?.text || 'No messages yet...'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}
