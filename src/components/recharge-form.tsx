
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import type { RechargeFormData } from '@/lib/types';

const formSchema = z.object({
  rechargeAmount: z.coerce.number().min(10, { message: 'Recharge amount must be at least ₹10.' }),
});

interface RechargeFormProps {
    onSubmit: (data: RechargeFormData) => void;
}

export default function RechargeForm({ onSubmit }: RechargeFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rechargeAmount: 10,
    },
  });

  return (
    <Card>
        <CardContent className="p-6">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
  );
}
