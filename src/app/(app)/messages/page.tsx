
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { listenToUserConversations, markMessagesAsRead } from '@/lib/mock-data';
import type { Conversation, ChatMessage } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MessagesPage() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        
        setLoading(true);
        const unsubscribe = listenToUserConversations(user.uid, (userConvos) => {
            setConversations(userConvos);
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

    const handleConversationClick = (conversationId: string) => {
        if(user) {
            markMessagesAsRead(conversationId, user.uid);
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-secondary dark:bg-slate-900">
            <Header />
            <main className="flex-1 py-12">
                <div className="container mx-auto max-w-4xl">
                    <div className="text-center mb-12">
                        <MessageSquare className="mx-auto h-12 w-12 text-primary" />
                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl dark:text-white">
                            Your Messages
                        </h1>
                        <p className="mt-3 text-lg leading-8 text-muted-foreground dark:text-slate-400">
                            All your conversations in one place.
                        </p>
                    </div>

                    <Card className="dark:bg-slate-800 dark:border-slate-700">
                        <CardHeader>
                            <CardTitle className="dark:text-white">Conversations</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <p className="dark:text-slate-300">Loading conversations...</p>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-10">
                                    <p className="text-muted-foreground dark:text-slate-400 mb-4">You have no messages.</p>
                                </div>
                            ) : (
                                <ul className="divide-y dark:divide-slate-700">
                                    {conversations.map(convo => {
                                        const otherParticipant = getOtherParticipant(convo);
                                        const unreadCount = getUnreadCount(convo);
                                        const hasUnread = unreadCount > 0;

                                        return (
                                            <li key={convo.id}>
                                                <Link href={`/messages/${convo.id}`} 
                                                    className="block p-4 hover:bg-muted dark:hover:bg-slate-700"
                                                    onClick={() => handleConversationClick(convo.id)}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <Avatar>
                                                            <AvatarImage src={otherParticipant?.photoURL || undefined} />
                                                            <AvatarFallback>{getInitials(otherParticipant?.displayName || null)}</AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <div className="flex justify-between">
                                                                <p className={cn("font-semibold dark:text-white", hasUnread && "font-bold")}>{otherParticipant?.displayName || 'Unknown User'}</p>
                                                                <p className="text-sm text-muted-foreground dark:text-slate-400">
                                                                    {convo.updatedAt && formatDistanceToNow(new Date(convo.updatedAt), { addSuffix: true })}
                                                                </p>
                                                            </div>
                                                            <p className={cn("text-sm text-muted-foreground dark:text-slate-400 truncate", hasUnread && "font-bold text-foreground dark:text-white")}>
                                                                {convo.lastMessage?.text || 'No messages yet...'}
                                                            </p>
                                                        </div>
                                                        {hasUnread && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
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
