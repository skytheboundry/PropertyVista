
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import type { RechargeFormData } from '@/lib/types';

interface RechargeUpiPaymentProps {
    formData: RechargeFormData;
    onBack: () => void;
}

export default function RechargeUpiPayment({ formData, onBack }: RechargeUpiPaymentProps) {
  const { user, updateUserBalance } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const companyUpiId = "company-upi@bank";

  const handlePaymentConfirmation = async () => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Not Logged In',
            description: 'You must be logged in to recharge your wallet.',
        });
        return;
    }
    setIsLoading(true);
    
    try {
      const newBalance = user.walletBalance + formData.rechargeAmount;
      await updateUserBalance(user.uid, newBalance);
      
      router.push('/');
      toast({
        title: 'Recharge Successful',
        description: `Your wallet has been credited with ₹${formData.rechargeAmount}.`,
      });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Recharge Failed',
            description: error.message || 'An unexpected error occurred.',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm mx-auto">
        <CardContent className="flex flex-col items-center gap-4 pt-6">
            <div className="p-2 border rounded-md">
                 <Image
                    src="https://picsum.photos/200/200"
                    alt="UPI QR Code"
                    width={200}
                    height={200}
                    data-ai-hint="qr code"
                />
            </div>
            <div className="text-center">
                <p className="font-semibold text-lg">Amount: ₹{formData.rechargeAmount}</p>
                <p className="text-muted-foreground">UPI ID: {companyUpiId}</p>
            </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
             <Button onClick={handlePaymentConfirmation} disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'I Have Paid'
              )}
            </Button>
            <Button variant="link" onClick={onBack} className="w-full">
                Go Back
            </Button>
        </CardFooter>
    </Card>
  );
}
