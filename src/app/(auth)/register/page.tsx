
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import GenericUpiPayment from '@/components/generic-upi-payment';
import type { UserFormData } from '@/lib/types';
import { useEffect } from 'react';


export default function RegisterPage() {
  const [formData, setFormData] = useState<UserFormData | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { signUp } = useAuth();
  const { toast } = useToast();

  const step = searchParams.get('step');

  useEffect(() => {
    // If the step is 'payment' but there's no form data, redirect back to details
    if (step === 'payment' && !formData) {
        router.replace(pathname);
    }
  }, [step, formData, router, pathname]);

  const handleDetailsSubmit = (data: UserFormData) => {
    if (data.rechargeAmount < 10) {
        toast({
            variant: 'destructive',
            title: 'Invalid Amount',
            description: 'Recharge amount must be at least ₹10.',
        });
        return;
    }
    setFormData(data);
    router.push(`${pathname}?step=payment`);
  };

  const handlePaymentConfirmation = async () => {
    if (!formData) return false;
    const { email, password, name, phoneNumber, rechargeAmount } = formData;
    
    try {
      await signUp(email, password, name, phoneNumber, rechargeAmount);
      router.push('/');
      toast({
        title: 'Registration Successful',
        description: `Welcome to Vista Property! Your wallet has been credited with ₹${rechargeAmount}.`,
      });
      return true;
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: error.message,
        });
        return false;
    }
  };
  
  if (step === 'payment' && formData) {
      return (
        <div className="flex min-h-screen flex-col bg-secondary">
          <header className="p-4">
              <Logo />
          </header>
          <main className="flex-1 flex items-center justify-center py-12">
              <GenericUpiPayment 
                amount={formData.rechargeAmount}
                onConfirm={handlePaymentConfirmation}
                onBack={() => router.push('/register')}
                header={
                  <>
                    <CardTitle className="text-2xl font-headline">Complete Your Payment</CardTitle>
                    <CardDescription>Scan the QR code with your UPI app or pay to the UPI ID below.</CardDescription>
                  </>
                }
              />
          </main>
        </div>
      )
  }

  return (
    <div className="flex min-h-screen flex-col bg-secondary">
       <header className="p-4">
        <Logo />
      </header>
      <main className="flex-1 flex items-center justify-center py-12">
        <RegisterForm onSubmit={handleDetailsSubmit} />
      </main>
    </div>
  );
}


function RegisterForm({ onSubmit }: { onSubmit: (data: UserFormData) => void }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [rechargeAmount, setRechargeAmount] = useState('10');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ name, email, password, phoneNumber, rechargeAmount: Number(rechargeAmount) });
    };

    return (
        <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
                <div className="mb-4">
                    <UserPlus className="mx-auto h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
                <CardDescription>Enter your information to create an account and add funds to your wallet.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" placeholder="Max Robinson" required value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <Input id="phoneNumber" type="tel" placeholder="+91 12345 67890" required value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="rechargeAmount">Initial Wallet Recharge (₹)</Label>
                            <Input id="rechargeAmount" type="number" required value={rechargeAmount} onChange={(e) => setRechargeAmount(e.target.value)} min="10" />
                        </div>
                        <Button type="submit" className="w-full">
                            Proceed to Payment
                        </Button>
                    </div>
                </form>
                <div className="mt-4 text-center text-sm">
                    Already have an account?{' '}
                    <Link href="/login" className="underline">
                        Sign in
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
