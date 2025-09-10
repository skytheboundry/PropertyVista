
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { listenToUserConversations, markConversationAsRead } from '@/lib/mock-data';
import type { Conversation, ConversationParticipant } from '@/lib/types';
import { useAuth } from '@/context/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Inbox, MessageSquare } from 'lucide-react';
import AgentChatWindow from '@/components/agent-chat-window';
import { cn } from '@/lib/utils';

export default function AgentInboxPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth(); // Agent's user object

    useEffect(() => {
        if (!user) return;
        setLoading(true);
        // Using the listener to get real-time updates
        const unsubscribe = listenToUserConversations(user.uid, (agentConvos) => {
            setConversations(agentConvos);
            setLoading(false);
        });

        // Cleanup listener on component unmount
        return () => unsubscribe();
    }, [user]);

    const getOtherParticipant = (convo: Conversation): ConversationParticipant | null => {
        if (!user) return null;
        // In the agent inbox, we need to make sure we get the other user's info, which is already in the participants array.
        return convo.participants.find(p => p.uid !== user.uid) || null;
    }
    
    const getInitials = (name: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    const handleSelectConversation = (convo: Conversation) => {
        setSelectedConversation(convo);
        if (user) {
            markConversationAsRead(convo.id, user.uid);
        }
    }

    const otherParticipantForSelected = selectedConversation ? getOtherParticipant(selectedConversation) : null;

    return (
        <div className="flex min-h-screen flex-col dark:bg-slate-900">
            <Header />
            <main className="flex-1 bg-secondary dark:bg-slate-900">
                <div className="container mx-auto py-12">
                    <div className="text-center mb-12">
                        <Inbox className="mx-auto h-12 w-12 text-primary" />
                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl dark:text-white">
                            Agent Inbox
                        </h1>
                        <p className="mt-3 text-lg leading-8 text-muted-foreground dark:text-slate-400">
                            Respond to and manage all your client inquiries.
                        </p>
                    </div>
                    <Card className="h-[70vh] overflow-hidden dark:bg-slate-800 dark:border-slate-700">
                        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
                            <div className="md:col-span-1 border-r h-full flex flex-col dark:border-slate-700">
                                <CardHeader>
                                    <CardTitle className="dark:text-white">All Conversations</CardTitle>
                                </CardHeader>
                                <ScrollArea className="flex-1">
                                    <CardContent className="p-0">
                                        {loading ? (
                                            <p className="p-6 text-center dark:text-slate-300">Loading conversations...</p>
                                        ) : conversations.length === 0 ? (
                                            <p className="p-6 text-center text-muted-foreground dark:text-slate-400">No conversations yet.</p>
                                        ) : (
                                            <div className="space-y-1">
                                                {conversations.map((convo) => {
                                                    const otherParticipant = getOtherParticipant(convo);
                                                    const hasUnread = user ? (convo.unreadCounts?.[user.uid] || 0) > 0 : false;
                                                    return (
                                                        <button
                                                            key={convo.id}
                                                            className={cn(`w-full text-left p-4 hover:bg-muted dark:hover:bg-slate-700`, selectedConversation?.id === convo.id ? 'bg-muted dark:bg-slate-700' : '')}
                                                            onClick={() => handleSelectConversation(convo)}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <Avatar className="h-10 w-10">
                                                                    <AvatarImage src={otherParticipant?.photoURL || undefined} />
                                                                    <AvatarFallback>{getInitials(otherParticipant?.displayName || null)}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex-1 truncate">
                                                                    <p className={cn("font-semibold truncate dark:text-white", hasUnread && "font-bold")}>{otherParticipant?.displayName}</p>
                                                                    <p className="text-sm text-muted-foreground dark:text-slate-400 truncate">{convo.propertyTitle || 'Direct Message'}</p>
                                                                    <p className={cn("text-sm text-muted-foreground dark:text-slate-400 truncate italic", hasUnread && "font-bold text-foreground dark:text-white")}>
                                                                        {convo.lastMessage?.text}
                                                                    </p>
                                                                </div>
                                                                 {hasUnread && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full self-start mt-1"></div>}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </CardContent>
                                </ScrollArea>
                            </div>
                            <div className="md:col-span-2 h-full flex flex-col items-center justify-center">
                                {selectedConversation && otherParticipantForSelected ? (
                                     <div className="w-full h-full flex flex-col">
                                        <AgentChatWindow key={selectedConversation.id} conversationId={selectedConversation.id} otherParticipant={otherParticipantForSelected} />
                                    </div>
                                ) : (
                                    <div className="text-center text-muted-foreground dark:text-slate-400">
                                        <MessageSquare className="mx-auto h-12 w-12" />
                                        <p className="mt-4">Select a conversation to start chatting</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}
