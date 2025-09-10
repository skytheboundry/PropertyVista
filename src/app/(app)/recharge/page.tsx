
'use client';

import { useState } from 'react';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Wallet } from "lucide-react";
import RechargeForm from '@/components/recharge-form';
import RechargeUpiPayment from '@/components/recharge-upi-payment';
import type { RechargeFormData } from '@/lib/types';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';

export default function RechargePage() {
  const [step, setStep] = useState<'details' | 'payment'>('details');
  const [formData, setFormData] = useState<RechargeFormData | null>(null);
  const { user, loading } = useAuth();
  const router = useRouter();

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
          {step === 'details' && <RechargeForm onSubmit={handleDetailsSubmit} />}
          {step === 'payment' && formData && <RechargeUpiPayment formData={formData} onBack={handleBack} />}
        </div>
      </main>
      <Footer />
    </div>
  );
}
