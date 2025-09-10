
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquare, X, Loader2 } from 'lucide-react';
import { Card } from './ui/card';
import ChatWindow from './chat-window';
import { useAuth } from '@/context/auth-context';
import { getAdminUser, startSupportConversation, getConversationById } from '@/lib/mock-data';
import type { ConversationParticipant, Conversation } from '@/lib/types';

export default function SupportChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [admin, setAdmin] = useState<ConversationParticipant | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        if (!isOpen || !user) return;

        async function initChat() {
            setIsLoading(true);
            const adminUser = await getAdminUser();
            if (!adminUser) {
                console.error("Support chat requires a designated admin user.");
                setIsLoading(false);
                return;
            }

            const userParticipant: ConversationParticipant = {
                uid: user.uid,
                displayName: user.displayName,
                photoURL: user.photoURL || null,
            };

            const adminParticipant: ConversationParticipant = {
                uid: adminUser.uid,
                displayName: adminUser.displayName,
                photoURL: adminUser.photoURL || null,
            };

            setAdmin(adminParticipant);

            const convoId = await startSupportConversation(userParticipant, adminParticipant);
            const fullConvo = await getConversationById(convoId);
            setConversation(fullConvo);
            setIsLoading(false);
        }

        initChat();
    }, [isOpen, user]);


    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    if (!user || user.role === 'admin') {
        return null; // Don't show the widget for admins
    }

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {isOpen ? (
                <Card className="w-80 h-96 shadow-lg flex flex-col">
                    {isLoading || !conversation || !admin ? (
                         <div className="flex justify-center items-center h-full">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <ChatWindow 
                            conversation={conversation}
                            otherParticipant={admin}
                            onClose={() => setIsOpen(false)}
                        />
                    )}
                </Card>
            ) : (
                <Button
                    onClick={toggleChat}
                    className="rounded-full w-16 h-16 shadow-lg"
                >
                    <MessageSquare className="w-8 h-8" />
                </Button>
            )}
        </div>
    );
}
