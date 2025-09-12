
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';

interface PhonePePaymentProps {
    amount: number;
    onConfirm: () => Promise<boolean>;
    onBack: () => void;
    header?: React.ReactNode;
}

const FAKE_OTP = '123456';

export default function PhonePePayment({ amount, onConfirm, onBack, header }: PhonePePaymentProps) {
  const [step, setStep] = useState<'pay' | 'otp' | 'verifying'>('pay');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const handlePay = () => {
      setIsLoading(true);
      // Simulate API call to initiate payment
      setTimeout(() => {
          setIsLoading(false);
          setStep('otp');
          toast({
              title: 'OTP Sent',
              description: `An OTP has been sent to your registered mobile number. (Hint: it's ${FAKE_OTP})`
          })
      }, 1500);
  }

  const handleConfirm = async () => {
    if (otp !== FAKE_OTP) {
        toast({
            variant: 'destructive',
            title: 'Invalid OTP',
            description: 'The OTP you entered is incorrect. Please try again.'
        });
        return;
    }

    setStep('verifying');
    setIsLoading(true);
    const success = await onConfirm();
    if (!success) {
      setIsLoading(false);
      setStep('otp'); // Go back to OTP step on failure
    }
  };

  return (
    <Card className="w-full max-w-sm mx-auto border-none shadow-none bg-transparent">
        <div className="bg-[#5f259f] rounded-t-lg p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
                 <Image src="https://picsum.photos/seed/phonepe-logo/40/40" width="40" height="40" alt="PhonePe Logo" className="rounded-full" data-ai-hint="logo phonepe" />
                <div>
                    <p className="text-xs">Pay using UPI</p>
                    <p className="font-bold">Vista Property</p>
                </div>
            </div>
            <p className="font-bold text-xl">₹ {amount.toFixed(2)}</p>
        </div>

        {step === 'pay' && (
            <CardContent className="flex flex-col items-center gap-4 pt-6 bg-white">
                <p className="text-sm font-semibold text-center">You are paying ₹{amount.toFixed(2)} to Vista Property.</p>
                <p className="text-xs text-muted-foreground">Click below to proceed to the next step.</p>
            </CardContent>
        )}

        {step === 'otp' && (
            <CardContent className="flex flex-col items-center gap-4 pt-6 bg-white">
                <p className="text-sm font-semibold text-center">Enter the 6-digit OTP sent to your mobile device.</p>
                <Input 
                    type="text" 
                    maxLength={6}
                    placeholder="------"
                    className="text-center text-lg tracking-[0.5em]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                />
            </CardContent>
        )}

        {step === 'verifying' && (
            <CardContent className="flex flex-col items-center justify-center gap-4 py-10 bg-white h-32">
                <Loader2 className="h-8 w-8 animate-spin text-[#5f259f]" />
                <p className="text-sm text-muted-foreground">Verifying your payment...</p>
            </CardContent>
        )}

        <CardFooter className="flex-col gap-2 bg-white rounded-b-lg p-4">
            {step === 'pay' && (
                <Button onClick={handlePay} disabled={isLoading} className="w-full bg-[#5f259f] hover:bg-[#5f259f]/90 h-12">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    `Pay ₹${amount.toFixed(2)}`
                )}
                </Button>
            )}

             {step === 'otp' && (
                <Button onClick={handleConfirm} disabled={isLoading} className="w-full bg-[#5f259f] hover:bg-[#5f259f]/90 h-12">
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    'Verify & Pay'
                )}
                </Button>
            )}
            
            <Button variant="ghost" onClick={onBack} className="w-full text-gray-500" disabled={isLoading}>
                Cancel Payment
            </Button>
        </CardFooter>
    </Card>
  );
}
