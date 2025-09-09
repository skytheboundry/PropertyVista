
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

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
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/context/auth-context';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  message: z.string().min(10, { message: 'Message must be at least 10 characters.' }),
});

interface ServiceQueryFormProps {
    serviceTitle: string;
}

export default function ServiceQueryForm({ serviceTitle }: ServiceQueryFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.displayName || '',
      email: user?.email || '',
      message: `I would like to inquire about the ${serviceTitle} service.`,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    // Simulate sending an email or notification
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    
    console.log('Service Query Submitted:', values);

    toast({
      title: 'Query Sent!',
      description: 'Your request has been sent. Our team will get back to you shortly.',
    });
  }

  return (
    <>
        <DialogHeader>
            <DialogTitle>Request Information</DialogTitle>
            <DialogDescription>Fill out the form to learn more about our {serviceTitle} service.</DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-6 pt-4">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                        <Input placeholder="John Doe" {...field} disabled={!user}/>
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
                        <Input placeholder="john.doe@example.com" {...field} disabled={!user} />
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
                    <FormLabel>Your Message</FormLabel>
                    <FormControl>
                        <Textarea className="min-h-[100px]" {...field} disabled={!user} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full" disabled={!user || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : 'Submit Request'}
                </Button>
                {!user && (
                    <p className="text-center text-sm text-muted-foreground">
                        Please log in to submit a query.
                    </p>
                )}
            </form>
            </Form>
      </div>
    </>
  );
}
