

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useAuth } from '@/context/auth-context';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { startOrGetConversation, sendChatMessage, getUserById } from '@/lib/mock-data';
import type { ConversationParticipant } from '@/lib/types';


const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  phone: z.string().optional(),
  message: z.string().min(10, { message: 'Message must be at least 10 characters.' }),
});

const CONTACT_COST = 1;

interface ContactFormProps {
    propertyId: string;
    agentId: string;
    onInquirySuccess: (conversationId: string) => void;
}

export default function ContactForm({ propertyId, agentId, onInquirySuccess }: ContactFormProps) {
  const { toast } = useToast();
  const { user, loading, updateUserBalance } = useAuth();
  const [showRechargeDialog, setShowRechargeDialog] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.displayName || '',
      email: user?.email || '',
      phone: '',
      message: 'I am interested in this property and would like to request more information.',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to contact an agent.',
        });
        return;
    }
    
    if (user.walletBalance < CONTACT_COST) {
        setShowRechargeDialog(true);
        return;
    }

    try {
        const agent = await getUserById(agentId);
        if (!agent) {
             throw new Error("Could not find the property agent.");
        }

        const userParticipant: ConversationParticipant = {
            uid: user.uid,
            displayName: user.displayName,
            photoURL: user.photoURL || null,
        };

        const agentParticipant: ConversationParticipant = {
            uid: agent.uid,
            displayName: agent.displayName,
            photoURL: agent.photoURL || null,
        };

        const conversationId = await startOrGetConversation(userParticipant, agentParticipant, propertyId);

        // Check if this is a new conversation. If so, send the initial message.
        // A simple check could be if there are existing messages, but for now we'll assume first contact sends message.
        // A better check might be needed in a real app.
        if (values.message) {
            await sendChatMessage(conversationId, user.uid, values.message);
        }

        await updateUserBalance(user.uid, user.walletBalance - CONTACT_COST);

        toast({
            title: 'Chat Started!',
            description: `Your chat has been started. An agent will be with you shortly. ₹${CONTACT_COST} has been deducted from your wallet.`,
        });
        form.reset();
        onInquirySuccess(conversationId);
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: error.message || 'An unexpected error occurred.',
        });
    }
  }

  return (
    <>
      <Card>
          <CardHeader>
              <CardTitle>Contact Agent</CardTitle>
              <CardDescription>Fill out the form to learn more about this property.</CardDescription>
          </CardHeader>
          <CardContent>
              <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                          <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                          <Input placeholder="john.doe@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Phone (Optional)</FormLabel>
                      <FormControl>
                          <Input placeholder="(123) 456-7890" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                          <Textarea className="min-h-[100px]" {...field} />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <Button type="submit" className="w-full" disabled={loading || !user}>Pay ₹{CONTACT_COST} to Contact Agent</Button>
              </form>
              </Form>
        </CardContent>
      </Card>
      <AlertDialog open={showRechargeDialog} onOpenChange={setShowRechargeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Insufficient Balance</AlertDialogTitle>
            <AlertDialogDescription>
              Your wallet balance is too low to perform this action. Please add funds to continue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push('/recharge')}>
              Recharge Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
