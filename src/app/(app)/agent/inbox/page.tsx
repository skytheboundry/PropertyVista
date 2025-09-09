
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getAllInquiries } from '@/lib/mock-data';
import type { Inquiry, Property, ChatMessage } from '@/lib/types';
import { useAuth, User } from '@/context/auth-context';
import ChatWindow from '@/components/chat-window';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Inbox, MessageSquare } from 'lucide-react';

interface FullInquiry extends Inquiry {
    propertyTitle?: string;
    userName?: string;
    userInitials?: string;
}

export default function AgentInboxPage() {
    const [inquiries, setInquiries] = useState<FullInquiry[]>([]);
    const [selectedInquiry, setSelectedInquiry] = useState<FullInquiry | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth(); // Using auth to check if an agent is logged in

    useEffect(() => {
        async function fetchInquiries() {
            setLoading(true);
            const allInquiries = await getAllInquiries();
            setInquiries(allInquiries);
            setLoading(false);
        }

        fetchInquiries();
    }, []);

    const getLastMessage = (messages: { [messageId: string]: ChatMessage }): ChatMessage | null => {
        if (!messages) return null;
        const messageArray = Object.values(messages);
        if (messageArray.length === 0) return null;
        return messageArray.sort((a, b) => b.timestamp - a.timestamp)[0];
    }
    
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
                                            <p className="p-6 text-center">Loading inquiries...</p>
                                        ) : inquiries.length === 0 ? (
                                            <p className="p-6 text-center text-muted-foreground">No inquiries yet.</p>
                                        ) : (
                                            <div className="space-y-1">
                                                {inquiries.map((inquiry) => {
                                                    const lastMessage = getLastMessage(inquiry.messages);
                                                    return (
                                                        <button
                                                            key={inquiry.id}
                                                            className={`w-full text-left p-4 hover:bg-muted ${selectedInquiry?.id === inquiry.id ? 'bg-muted' : ''}`}
                                                            onClick={() => setSelectedInquiry(inquiry)}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <Avatar className="h-10 w-10">
                                                                    <AvatarFallback>{inquiry.userInitials || 'U'}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex-1 truncate">
                                                                    <p className="font-semibold truncate">{inquiry.userName}</p>
                                                                    <p className="text-sm text-muted-foreground truncate">{inquiry.propertyTitle}</p>
                                                                    <p className="text-sm text-muted-foreground truncate italic">
                                                                        {lastMessage?.text}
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
                                {selectedInquiry ? (
                                     <div className="w-full h-full flex flex-col">
                                        <div className="p-4 border-b">
                                            <h3 className="font-semibold">{selectedInquiry.userName}</h3>
                                            <p className="text-sm text-muted-foreground">{selectedInquiry.propertyTitle}</p>
                                        </div>
                                        {/* This is a simplified version. The ChatWindow would need to be adapted for agents. */}
                                        <div className="p-4 flex-1 overflow-y-auto">
                                             <ChatWindow inquiryId={selectedInquiry.id} onClose={() => setSelectedInquiry(null)} />
                                        </div>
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

// We will render the client-side chat window inside the agent inbox.
// The existing ChatWindow has been designed to be portable.
// For this prototype, we'll make it so it appears inline for the agent, not as a popup.

function AgentChatInterface({ inquiry, onClose }: { inquiry: FullInquiry, onClose: () => void }) {
    const { user } = useAuth(); // Agent's identity
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    
    // This is a placeholder for where chat logic would go.
    // The existing ChatWindow can be adapted and used here.

    return (
        <div className="flex flex-col h-full">
            <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
                <div>
                    <CardTitle className="text-lg">{inquiry.userName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{inquiry.propertyTitle}</p>
                </div>
                 <button onClick={onClose} className="text-muted-foreground hover:text-foreground">&times;</button>
            </CardHeader>
            <CardContent className="flex-1 p-4 overflow-y-auto">
                {/* Chat messages would be rendered here */}
                 <p className="text-center text-muted-foreground">Chat history will appear here.</p>
            </CardContent>
            <div className="p-4 border-t">
                {/* Chat input form would go here */}
                <p className="text-center text-muted-foreground">Agent chat input</p>
            </div>
        </div>
    );
}
