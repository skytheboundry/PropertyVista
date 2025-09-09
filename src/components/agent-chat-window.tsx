
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/auth-context';
import { listenToChatMessages, sendChatMessage } from '@/lib/mock-data';
import type { ChatMessage } from '@/lib/types';
import { Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from './ui/avatar';

interface AgentChatWindowProps {
  inquiryId: string;
}

export default function AgentChatWindow({ inquiryId }: AgentChatWindowProps) {
  const { user } = useAuth(); // This is the AGENT
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inquiryId) return;
    // This needs to be adapted for inquiries if the data structure differs
    const unsubscribe = listenToChatMessages(inquiryId, (updatedMessages) => {
      setMessages(updatedMessages);
    });
    return () => unsubscribe();
  }, [inquiryId]);

  useEffect(() => {
    if (viewportRef.current) {
        viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !user) return;

    // Agent always sends as 'agent'
    await sendChatMessage(inquiryId, 'agent', newMessage.trim());
    setNewMessage('');
  };

  const getSenderInitials = (senderId: string) => {
      if (senderId === 'agent') return 'A';
      // In a real app, you'd fetch user details, but for now we'll fake it.
      return 'U';
  }

  return (
    <div className="w-full flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
        <CardTitle className="text-lg">Chat with User</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full" viewportRef={viewportRef}>
          <div className="p-4 space-y-4">
            {messages.map((msg) => {
              const isSender = msg.senderId === 'agent';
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
                      <AvatarFallback>{getSenderInitials(msg.senderId)}</AvatarFallback>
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
                      <AvatarFallback>{getSenderInitials(msg.senderId)}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex w-full items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            disabled={!user}
          />
          <Button type="submit" size="icon" disabled={!user}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </CardFooter>
    </div>
  );
}
