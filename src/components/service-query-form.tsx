
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState, useEffect } from 'react';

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
import { DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { useAuth } from '@/context/auth-context';
import { Loader2, MapPin } from 'lucide-react';
import { addServiceQuery } from '@/lib/mock-data';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  phone: z.string().min(10, { message: 'A valid phone number is required.' }),
  message: z.string().min(10, { message: 'Message must be at least 10 characters.' }),
});

interface ServiceQueryFormProps {
    serviceTitle: string;
}

export default function ServiceQueryForm({ serviceTitle }: ServiceQueryFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.village || 'Unknown location';
            setLocation(city);
          } catch (error) {
            setLocationError('Could not fetch location details.');
          } finally {
            setIsLocationLoading(false);
          }
        },
        (err) => {
          setLocationError(err.message);
          setIsLocationLoading(false);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
      setIsLocationLoading(false);
    }
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.displayName || '',
      email: user?.email || '',
      phone: user?.phoneNumber || '',
      message: `I would like to inquire about the ${serviceTitle} service.`,
    },
  });
  
  useEffect(() => {
      if(user) {
          form.setValue('name', user.displayName || '');
          form.setValue('email', user.email || '');
          form.setValue('phone', user.phoneNumber || '');
      }
  }, [user, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to submit a query.',
        });
        return;
    }
    setIsLoading(true);

    try {
        await addServiceQuery({
            ...values,
            userId: user.uid,
            serviceTitle,
            location: location || locationError || 'Not available'
        });

        toast({
            title: 'Query Sent!',
            description: 'Your request has been sent. Our team will get back to you shortly.',
        });
        
        // This is a bit of a hack to close the dialog from within the form
        document.getElementById('close-dialog-button')?.click();

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'An unexpected error occurred.',
        });
    } finally {
        setIsLoading(false);
    }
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
                name="phone"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                        <Input placeholder="(123) 456-7890" {...field} disabled={!user}/>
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

                <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {isLocationLoading && <span className="flex items-center gap-1"><Loader2 className="h-4 w-4 animate-spin" /> Fetching location...</span>}
                    {location && <span>Location: {location}</span>}
                    {locationError && <span>Location: Not available</span>}
                </div>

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
      <DialogClose id="close-dialog-button" className="hidden" />
    </>
  );
}
