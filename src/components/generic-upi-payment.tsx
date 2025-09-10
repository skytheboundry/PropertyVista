
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { Loader2 } from 'lucide-react';

interface GenericUpiPaymentProps {
    amount: number;
    onConfirm: () => Promise<boolean>;
    onBack: () => void;
    header?: React.ReactNode;
}

export default function GenericUpiPayment({ amount, onConfirm, onBack, header }: GenericUpiPaymentProps) {
  const [isLoading, setIsLoading] = useState(false);
  const companyUpiId = "company-upi@bank";

  const handleConfirm = async () => {
    setIsLoading(true);
    const success = await onConfirm();
    if (!success) {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm mx-auto">
        {header && <CardHeader className="text-center">{header}</CardHeader>}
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
                <p className="font-semibold text-lg">Amount: ₹{amount}</p>
                <p className="text-muted-foreground">UPI ID: {companyUpiId}</p>
            </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
             <Button onClick={handleConfirm} disabled={isLoading} className="w-full">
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
