
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth, User } from '@/context/auth-context';
import { getConversationById } from '@/lib/mock-data';
import type { Conversation, ConversationParticipant } from '@/lib/types';
import ChatWindow from '@/components/chat-window';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function AdminConversationPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const conversationId = params.conversationId as string;
    
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !conversationId) return;

        async function fetchConversation() {
            setLoading(true);
            const convo = await getConversationById(conversationId);

            if (!convo || !convo.participantIds.includes(user.uid)) {
                router.push('/admin/support');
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
        return (
            <div className="p-8">
                <p>Conversation not found.</p>
                 <Button asChild variant="link" className="mt-4">
                    <Link href="/admin/support"><ArrowLeft className="mr-2"/> Back to Support</Link>
                </Button>
            </div>
        )
    }

    const otherParticipant = conversation.participants.find(p => p.uid !== user?.uid);

    if (!otherParticipant) {
         return (
            <div className="p-8">
                <p>Could not identify conversation participant.</p>
            </div>
        )
    }


    return (
        <div className="flex flex-col h-full">
             <div className="p-4 border-b">
                <Button asChild variant="ghost">
                    <Link href="/admin/support"><ArrowLeft className="mr-2"/> Back to Conversations</Link>
                </Button>
             </div>
            <main className="flex-1 overflow-hidden">
                <ChatWindow
                    conversation={conversation}
                    otherParticipant={otherParticipant}
                />
            </main>
        </div>
    );
}
