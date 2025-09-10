
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, User } from '@/context/auth-context';
import { getConversationById } from '@/lib/mock-data';
import type { Conversation, ConversationParticipant } from '@/lib/types';
import ChatWindow from '@/components/chat-window';
import { Loader2 } from 'lucide-react';

export default function ConversationPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const conversationId = params.id as string;
    
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !conversationId) return;

        async function fetchConversation() {
            setLoading(true);
            const convo = await getConversationById(conversationId);

            if (!convo || !convo.participantIds.includes(user.uid)) {
                // Invalid conversation or user is not a part of it.
                router.push('/messages');
                return;
            }

            setConversation(convo);
            setLoading(false);
        }

        fetchConversation();

    }, [conversationId, user, router]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-16 w-16 animate-spin" />
            </div>
        )
    }
    
    if (!conversation) {
        // This case should be handled by the redirect, but as a fallback:
        return <p>Conversation not found.</p>
    }
    
    const otherParticipant = conversation.participants.find(p => p.uid !== user?.uid);
    if (!otherParticipant) {
        return <p>Could not load conversation participant.</p>
    }

    return (
        <div className="flex flex-col h-screen">
            <main className="flex-1 overflow-hidden">
                <ChatWindow
                    conversation={conversation}
                    otherParticipant={otherParticipant}
                />
            </main>
        </div>
    );
}
