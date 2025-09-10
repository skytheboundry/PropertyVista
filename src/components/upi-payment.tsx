
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import type { UserFormData } from '@/lib/types';
import Link from 'next/link';

interface UpiPaymentProps {
    formData: UserFormData;
}

export default function UpiPayment({ formData }: UpiPaymentProps) {
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const companyUpiId = "company-upi@bank";

  const handlePaymentConfirmation = async () => {
    setIsLoading(true);
    const { email, password, name, phoneNumber, rechargeAmount } = formData;
    
    try {
      await signUp(email, password, name, phoneNumber, rechargeAmount);
      router.push('/');
      toast({
        title: 'Registration Successful',
        description: `Welcome to Vista Property! Your wallet has been credited with ₹${rechargeAmount}.`,
      });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
                <Logo />
            </div>
            <CardTitle className="text-2xl font-headline">Complete Your Payment</CardTitle>
            <CardDescription>Scan the QR code with your UPI app or pay to the UPI ID below.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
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
        <CardFooter className="flex flex-col gap-2">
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
            <Button variant="link" asChild>
                <Link href="/register">Go Back</Link>
            </Button>
        </CardFooter>
    </Card>
  );
}
