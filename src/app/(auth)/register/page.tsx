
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

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rechargeAmount, setRechargeAmount] = useState('101');
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(rechargeAmount) <= 100) {
        toast({
            variant: 'destructive',
            title: 'Invalid Amount',
            description: 'Recharge amount must be greater than 100.',
        });
        return;
    }
    try {
      await signUp(email, password, name, Number(rechargeAmount));
      router.push('/');
      toast({
        title: 'Registration Successful',
        description: 'Welcome to Property Vista! Your wallet has been credited.',
      });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: error.message,
        });
    }
  };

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
                <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
                <CardDescription>Enter your information to create an account</CardDescription>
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
                            <Label htmlFor="rechargeAmount">Recharge Amount (₹)</Label>
                            <Input id="rechargeAmount" type="number" required value={rechargeAmount} onChange={(e) => setRechargeAmount(e.target.value)} min="101" />
                        </div>
                        <Button type="submit" className="w-full">
                            Create account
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
      </main>
    </div>
  );
}
