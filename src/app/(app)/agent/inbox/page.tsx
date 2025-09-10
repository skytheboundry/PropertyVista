
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAgentConversations } from '@/lib/mock-data';
import type { Conversation, ConversationParticipant } from '@/lib/types';
import { useAuth } from '@/context/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Inbox, MessageSquare } from 'lucide-react';
import AgentChatWindow from '@/components/agent-chat-window';

export default function AgentInboxPage() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth(); // Agent's user object

    useEffect(() => {
        async function fetchConversations() {
            if (!user) return;
            setLoading(true);
            const agentConvos = await getAgentConversations(user.uid);
            setConversations(agentConvos);
            setLoading(false);
        }

        fetchConversations();
    }, [user]);

    const getOtherParticipant = (convo: Conversation): ConversationParticipant | null => {
        if (!user) return null;
        return convo.participants.find(p => p.uid !== user.uid) || null;
    }
    
    const getInitials = (name: string | null) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    const otherParticipantForSelected = selectedConversation ? getOtherParticipant(selectedConversation) : null;

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 bg-secondary">
                <div className="container mx-auto py-12">
                    <div className="text-center mb-12">
                        <Inbox className="mx-auto h-12 w-12 text-primary" />
                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                            Agent Inbox
                        </h1>
                        <p className="mt-3 text-lg leading-8 text-muted-foreground">
                            Respond to and manage all your client inquiries.
                        </p>
                    </div>
                    <Card className="h-[70vh] overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
                            <div className="md:col-span-1 border-r h-full flex flex-col">
                                <CardHeader>
                                    <CardTitle>All Conversations</CardTitle>
                                </CardHeader>
                                <ScrollArea className="flex-1">
                                    <CardContent className="p-0">
                                        {loading ? (
                                            <p className="p-6 text-center">Loading conversations...</p>
                                        ) : conversations.length === 0 ? (
                                            <p className="p-6 text-center text-muted-foreground">No conversations yet.</p>
                                        ) : (
                                            <div className="space-y-1">
                                                {conversations.map((convo) => {
                                                    const otherParticipant = getOtherParticipant(convo);
                                                    return (
                                                        <button
                                                            key={convo.id}
                                                            className={`w-full text-left p-4 hover:bg-muted ${selectedConversation?.id === convo.id ? 'bg-muted' : ''}`}
                                                            onClick={() => setSelectedConversation(convo)}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <Avatar className="h-10 w-10">
                                                                    <AvatarImage src={otherParticipant?.photoURL || undefined} />
                                                                    <AvatarFallback>{getInitials(otherParticipant?.displayName || null)}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex-1 truncate">
                                                                    <p className="font-semibold truncate">{otherParticipant?.displayName}</p>
                                                                    <p className="text-sm text-muted-foreground truncate">{convo.propertyTitle || 'Direct Message'}</p>
                                                                    <p className="text-sm text-muted-foreground truncate italic">
                                                                        {convo.lastMessage?.text}
                                                                    </p>
                                                                </div>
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
                                    <div className="text-center text-muted-foreground">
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
