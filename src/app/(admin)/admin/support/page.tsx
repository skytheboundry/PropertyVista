
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { listenToSupportConversations } from '@/lib/mock-data';
import type { Conversation, ChatMessage } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { LifeBuoy, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AdminSupportPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        
        setLoading(true);
        const unsubscribe = listenToSupportConversations((supportConvos) => {
            const sanitizedConvos = supportConvos.map(convo => ({
                ...convo,
                messages: convo.messages || {}
            }));
            setConversations(sanitizedConvos);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const getUnreadCount = (convo: Conversation) => {
        if (!user || !convo.messages) return 0;
        return Object.values(convo.messages).filter(msg => !msg.read && msg.senderId !== user.uid).length;
    };

    const getOtherParticipant = (convo: Conversation) => {
        return convo.participants.find(p => p.uid !== user?.uid);
    }

    const getInitials = (name: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-8 flex items-center gap-4">
                <LifeBuoy className="h-8 w-8" />
                Customer Support Chats
            </h1>
            <Card>
                <CardHeader>
                    <CardTitle>All Support Conversations</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-16 w-16 animate-spin text-primary" />
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-muted-foreground">No support chats have been initiated yet.</p>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {conversations.map(convo => {
                                const otherParticipant = getOtherParticipant(convo);
                                const unreadCount = getUnreadCount(convo);
                                const hasUnread = unreadCount > 0;

                                return (
                                    <li key={convo.id} className="p-4 hover:bg-muted">
                                        <div className="flex items-center gap-4">
                                            <Avatar>
                                                <AvatarImage src={otherParticipant?.photoURL || undefined} />
                                                <AvatarFallback>{getInitials(otherParticipant?.displayName || null)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <div className="flex justify-between">
                                                    <p className={cn("font-semibold", hasUnread && "font-bold")}>{otherParticipant?.displayName || 'Unknown User'}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {convo.updatedAt && formatDistanceToNow(new Date(convo.updatedAt), { addSuffix: true })}
                                                    </p>
                                                </div>
                                                <p className={cn("text-sm text-muted-foreground truncate", hasUnread && "font-bold text-foreground")}>
                                                    {convo.lastMessage?.text || 'No messages yet...'}
                                                </p>
                                            </div>
                                            {hasUnread && <Badge variant="destructive">{unreadCount} Unread</Badge>}
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/admin/support/${convo.id}`}>
                                                    View Chat <ArrowRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
