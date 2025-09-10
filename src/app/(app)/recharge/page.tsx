
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Wallet } from "lucide-react";
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import GenericUpiPayment from '@/components/generic-upi-payment';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

const formSchema = z.object({
  rechargeAmount: z.coerce.number().min(10, { message: 'Recharge amount must be at least ₹10.' }),
});
type RechargeFormData = z.infer<typeof formSchema>;


export default function RechargePage() {
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [formData, setFormData] = useState<RechargeFormData | null>(null);
  const { user, loading, updateUserBalance } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<RechargeFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rechargeAmount: 10,
    },
  });

  if (loading) {
    return null; 
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleDetailsSubmit = (data: RechargeFormData) => {
    setFormData(data);
    setStep('payment');
  };

  const handleBack = () => {
      setStep('details');
      setFormData(null);
  }

  const handlePaymentConfirmation = async () => {
    if (!user || !formData) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'User or form data is missing.',
        });
        return false;
    }
    
    try {
      const newBalance = user.walletBalance + formData.rechargeAmount;
      await updateUserBalance(user.uid, newBalance);
      
      router.push('/');
      toast({
        title: 'Recharge Successful',
        description: `Your wallet has been credited with ₹${formData.rechargeAmount}.`,
      });
      return true;
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Recharge Failed',
            description: error.message || 'An unexpected error occurred.',
        });
        return false;
    }
  };


  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-lg py-12">
            <div className="text-center mb-10">
                <Wallet className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Recharge Your Wallet
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground">
                   {step === 'details' 
                    ? "Add funds to your wallet to continue using our services."
                    : "Complete the payment to add funds to your wallet."
                   }
                </p>
            </div>
          {step === 'details' && (
            <Card>
                <CardContent className="p-6">
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleDetailsSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="rechargeAmount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Amount to Recharge (₹)</FormLabel>
                                    <FormControl>
                                        <Input type="number" min="10" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full">
                            Proceed to Payment
                        </Button>
                    </form>
                    </Form>
              </CardContent>
            </Card>
          )}
          {step === 'payment' && formData && (
            <GenericUpiPayment
              amount={formData.rechargeAmount}
              onConfirm={handlePaymentConfirmation}
              onBack={handleBack}
            />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
