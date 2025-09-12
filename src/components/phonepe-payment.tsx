
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { Logo } from './logo';

interface PhonePePaymentProps {
    amount: number;
    onConfirm: () => Promise<boolean>;
    onBack: () => void;
    header?: React.ReactNode;
}

export default function PhonePePayment({ amount, onConfirm, onBack, header }: PhonePePaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const companyUpiId = "vistaproperty@ybl";

  const handleConfirm = async () => {
    setIsLoading(true);
    const success = await onConfirm();
    if (!success) {
      setIsLoading(false);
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
        <CardContent className="flex flex-col items-center gap-4 pt-6 bg-white">
            <p className="text-sm font-semibold">Scan the QR code to pay</p>
            <div className="p-2 border rounded-md">
                 <Image
                    src="https://picsum.photos/seed/phonepe-qr/200/200"
                    alt="PhonePe QR Code"
                    width={200}
                    height={200}
                    data-ai-hint="qr code"
                />
            </div>
            <div className="text-center">
                <p className="text-muted-foreground text-sm">UPI ID: <span className="font-semibold text-foreground">{companyUpiId}</span></p>
            </div>
        </CardContent>
        <CardFooter className="flex-col gap-2 bg-white rounded-b-lg p-4">
             <Button onClick={handleConfirm} disabled={isLoading} className="w-full bg-[#5f259f] hover:bg-[#5f259f]/90 h-12">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying Payment...
                </>
              ) : (
                'Confirm Payment'
              )}
            </Button>
            <Button variant="ghost" onClick={onBack} className="w-full text-gray-500">
                Cancel Payment
            </Button>
        </CardFooter>
    </Card>
  );
}

