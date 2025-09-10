

'use client';

import { useState, useEffect, useRef } from 'react';
import { CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/auth-context';
import { listenToChatMessages, sendChatMessage, markConversationAsRead } from '@/lib/mock-data';
import type { ChatMessage, ConversationParticipant } from '@/lib/types';
import { Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface AgentChatWindowProps {
  conversationId: string;
  otherParticipant: ConversationParticipant;
  onClose?: () => void;
}

export default function AgentChatWindow({ conversationId, otherParticipant, onClose }: AgentChatWindowProps) {
  const { user } = useAuth(); // This is the AGENT
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId || !user) return;

    markConversationAsRead(conversationId, user.uid);

    const unsubscribe = listenToChatMessages(conversationId, (updatedMessages) => {
      setMessages(updatedMessages);
    });
    return () => unsubscribe();
  }, [conversationId, user]);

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
    <div className="w-full flex flex-col h-full dark:bg-slate-900 dark:text-slate-50">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b dark:border-slate-700">
         <div className="flex items-center gap-4">
            <Avatar>
                <AvatarImage src={otherParticipant.photoURL || undefined} alt={otherParticipant.displayName || 'User'} />
                <AvatarFallback>{getInitials(otherParticipant.displayName)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-lg">{otherParticipant.displayName || 'User'}</CardTitle>
         </div>
        {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
            </Button>
        )}
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden bg-secondary/40 dark:bg-slate-800">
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
                       <AvatarImage src={participant?.photoURL || undefined} />
                      <AvatarFallback>{getInitials(participant?.displayName || null)}</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-[75%] rounded-lg p-3 text-sm',
                      isSender
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted dark:bg-slate-700 dark:text-slate-50'
                    )}
                  >
                    <p>{msg.text}</p>
                  </div>
                  {isSender && (
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={participant?.photoURL || undefined} />
                      <AvatarFallback>{getInitials(participant?.displayName || null)}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t dark:border-slate-700">
        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            disabled={!user}
            className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-50 dark:placeholder:text-slate-400"
          />
          <Button type="submit" size="icon" disabled={!user}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </CardFooter>
    </div>
  );
}
