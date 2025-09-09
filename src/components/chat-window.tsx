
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

interface ChatWindowProps {
  inquiryId: string;
  onClose?: () => void; // Make onClose optional for agent view
}

export default function ChatWindow({ inquiryId, onClose }: ChatWindowProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = listenToChatMessages(inquiryId, (updatedMessages) => {
      setMessages(updatedMessages);
    });
    return () => unsubscribe();
  }, [inquiryId]);

  useEffect(() => {
    // Auto-scroll to the bottom when new messages arrive
    if (viewportRef.current) {
        viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !user) return;

    // Agent sends as 'agent', user sends as their UID
    const senderId = user.email?.includes('agent') ? 'agent' : user.uid;
    
    await sendChatMessage(inquiryId, senderId, newMessage.trim());
    setNewMessage('');
  };

  const getSenderInitials = (senderId: string) => {
      if (senderId === 'agent') return 'A';
      if (user?.displayName) return user.displayName.charAt(0).toUpperCase();
      return 'U';
  }

  const isAgentView = !onClose;

  // Determine who the current user of the chat window is.
  // In the agent view, the current chatter is the 'agent'.
  // In the user view, it's the logged-in user's UID.
  const currentChatterId = isAgentView ? 'agent' : user?.uid;

  const chatUi = (
    <div className={cn("w-full flex flex-col", isAgentView ? "h-full" : "h-[60vh] w-96")}>
      {!isAgentView && (
        <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
          <CardTitle className="text-lg">Chat with Agent</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
      )}
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full" viewportRef={viewportRef}>
          <div className="p-4 space-y-4">
            {messages.map((msg) => {
              const isSender = msg.senderId === currentChatterId;
              return (
                <div
                  key={msg.id}
                  className={cn(
                    'flex items-end gap-2',
                    isSender ? 'justify-end' : 'justify-start'
                  )}
                >
                  {/* Avatar for receiver */}
                  {!isSender && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{getSenderInitials(msg.senderId)}</AvatarFallback>
                    </Avatar>
                  )}
                  
                  {/* Message bubble */}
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
                  
                  {/* Avatar for sender */}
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

  if (isAgentView) {
    return chatUi;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card>
          {chatUi}
      </Card>
    </div>
  );
}
