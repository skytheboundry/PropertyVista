
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import GenericUpiPayment from '@/components/generic-upi-payment';

const formSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    phoneNumber: z.string().min(10, 'A valid phone number is required'),
    rechargeAmount: z.coerce.number().min(10, { message: 'Initial recharge must be at least ₹10.' }),
});

type FormData = z.infer<typeof formSchema>;

export default function RegisterPage() {
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [formData, setFormData] = useState<FormData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phoneNumber: '',
      rechargeAmount: 10,
    },
  });

  const handleDetailsSubmit = (data: FormData) => {
    setFormData(data);
    setStep('payment');
  };

  const handlePaymentConfirmation = async () => {
    if (!formData) return false;
    
    setIsLoading(true);
    try {
      await signUp(
          formData.email, 
          formData.password, 
          formData.name, 
          formData.phoneNumber,
          formData.rechargeAmount
      );
      router.push('/');
      toast({
        title: 'Registration Successful',
        description: `Welcome! Your account has been created and your wallet credited with ₹${formData.rechargeAmount}.`,
      });
      return true;
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message,
      });
       setIsLoading(false); // Only set loading to false on error, so it continues on success
       return false;
    }
  };

  const handleBack = () => {
      setStep('details');
      setFormData(null);
  }


  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <header className="p-4">
        <Logo />
      </header>
      <main className="flex-1 flex items-center justify-center py-12">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="mb-4">
              <UserPlus className="mx-auto h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">
                {step === 'details' ? 'Create an Account' : 'Initial Recharge'}
            </CardTitle>
            <CardDescription>
                {step === 'details' 
                    ? 'Enter your information to create an account.'
                    : 'A one-time fee is required for registration.'
                }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 'details' ? (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleDetailsSubmit)}>
                    <div className="grid gap-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                <Label>Name</Label>
                                <FormControl>
                                    <Input placeholder="Max Robinson" {...field} />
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
                                <Label>Email</Label>
                                <FormControl>
                                    <Input type="email" placeholder="m@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                <Label>Password</Label>
                                <FormControl>
                                    <Input type="password" {...field} />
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
                                <Label>Phone Number</Label>
                                <FormControl>
                                    <Input type="tel" placeholder="+91 12345 67890" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="rechargeAmount"
                            render={({ field }) => (
                                <FormItem>
                                <Label>Initial Wallet Recharge (₹)</Label>
                                <FormControl>
                                    <Input type="number" min="10" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? 'Processing...' : 'Proceed to Payment'}
                        </Button>
                    </div>
                    </form>
                </Form>
            ) : formData ? (
                <GenericUpiPayment 
                    amount={formData.rechargeAmount}
                    onConfirm={handlePaymentConfirmation}
                    onBack={handleBack}
                />
            ) : null}

            <div className="mt-4 text-center text-sm">
              Already have an account?{' '}
              <Link href="/login" className="underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
