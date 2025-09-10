
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/auth-context';

const formSchema = z.object({
  displayName: z.string().min(1, 'Name is required'),
  phoneNumber: z.string().min(10, 'A valid phone number is required'),
});

type FormValues = z.infer<typeof formSchema>;

export default function EditProfileForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user, updateUserProfile } = useAuth();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayName: user?.displayName || '',
      phoneNumber: user?.phoneNumber || '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authorization Error',
            description: 'You must be logged in to update your profile.',
        });
        return;
    }

    setIsLoading(true);

    try {
        await updateUserProfile(user.uid, values);
        
        toast({
            title: 'Profile Updated!',
            description: 'Your profile has been successfully updated.',
        });

        router.refresh();

    } catch (error: any) {
        console.error('Failed to update profile:', error);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: error.message || 'An unexpected error occurred.',
        });
    } finally {
        setIsLoading(false);
    }
  };

  if (!user) {
      return (
          <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                  Please log in to edit your profile.
              </CardContent>
          </Card>
      )
  }
  
  return (
    <Card>
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Display Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., +1 555 123 4567" {...field} />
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
                    <Input type="email" value={user.email || ''} disabled />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isLoading || !user} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
