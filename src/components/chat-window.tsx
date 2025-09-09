
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/auth-context';
import { listenToChatMessages, sendChatMessage } from '@/lib/mock-data';
import type { ChatMessage, ConversationParticipant } from '@/lib/types';
import { Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface ChatWindowProps {
  conversationId: string;
  otherParticipant: ConversationParticipant;
  onClose?: () => void;
}

export default function ChatWindow({ conversationId, otherParticipant, onClose }: ChatWindowProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) return;
    const unsubscribe = listenToChatMessages(conversationId, (updatedMessages) => {
      setMessages(updatedMessages);
    });
    return () => unsubscribe();
  }, [conversationId]);

  useEffect(() => {
    if (viewportRef.current) {
        viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !user) return;

    await sendChatMessage(conversationId, user.uid, newMessage.trim());
    setNewMessage('');
  };
  
  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="flex flex-col h-full bg-background">
        <CardHeader className="flex flex-row items-center gap-4 p-4 border-b">
            <Avatar>
                <AvatarImage src={otherParticipant.photoURL || undefined} alt={otherParticipant.displayName || 'User'} />
                <AvatarFallback>{getInitials(otherParticipant.displayName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <CardTitle className="text-lg">{otherParticipant.displayName}</CardTitle>
            </div>
            {onClose && (
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="h-5 w-5" />
                </Button>
            )}
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full" viewportRef={viewportRef}>
                <div className="p-4 space-y-4">
                    {messages.map((msg) => {
                    const isSender = msg.senderId === user?.uid;
                    const participant = isSender ? user : otherParticipant;
                    return (
                        <div
                        key={msg.id}
                        className={cn(
                            'flex items-end gap-2',
                            isSender ? 'justify-end' : 'justify-start'
                        )}
                        >
                        {!isSender && (
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={participant.photoURL || undefined} />
                                <AvatarFallback>{getInitials(participant.displayName)}</AvatarFallback>
                            </Avatar>
                        )}
                        
                        <div
                            className={cn(
                            'max-w-[75%] rounded-lg p-3 text-sm',
                            isSender
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            )}
                        >
                            <p>{msg.text}</p>
                        </div>
                        
                        {isSender && (
                             <Avatar className="h-8 w-8">
                                <AvatarImage src={participant.photoURL || undefined} />
                                <AvatarFallback>{getInitials(participant.displayName)}</AvatarFallback>
                            </Avatar>
                        )}
                        </div>
                    );
                    })}
                </div>
            </ScrollArea>
        </CardContent>
        <CardFooter className="p-4 border-t bg-card">
            <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
            <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                disabled={!user}
            />
            <Button type="submit" size="icon" disabled={!user || !newMessage.trim()}>
                <Send className="h-5 w-5" />
            </Button>
            </form>
        </CardFooter>
    </div>
  );
}
