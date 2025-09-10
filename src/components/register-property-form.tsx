
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, CreditCard } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import type { NewProperty } from '@/lib/types';
import { useAuth } from '@/context/auth-context';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().min(1, 'Price is required'),
  currency: z.enum(['USD', 'INR']),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  bedrooms: z.coerce.number().min(0, 'Bedrooms are required'),
  bathrooms: z.coerce.number().min(0, 'Bathrooms are required'),
  area: z.coerce.number().min(1, 'Area is required'),
  propertyType: z.enum(['House', 'Apartment', 'Condo', 'Land']),
  listingType: z.enum(['Sale', 'Rent']),
  keyFeatures: z.string().min(1, 'At least one key feature is required'),
  contactNumber: z.string().min(10, 'A valid contact number is required'),
  images: z.any().refine((files) => files?.length >= 1, 'At least one image is required.'),
});

type FormValues = z.infer<typeof formSchema>;

const LISTING_FEE = 10;

const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export default function RegisterPropertyForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user, updateUserBalance } = useAuth();
  const [showRechargeDialog, setShowRechargeDialog] = useState(false);
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 100000,
      currency: 'USD',
      address: '',
      city: '',
      bedrooms: 3,
      bathrooms: 2,
      area: 2000,
      propertyType: 'House',
      listingType: 'Sale',
      keyFeatures: 'e.g., Garden, Garage, Balcony',
      contactNumber: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to register a property.',
        });
        return;
    }

    if (user.walletBalance < LISTING_FEE) {
        setShowRechargeDialog(true);
        return;
    }

    setIsLoading(true);

    try {
        const imageFiles = Array.from(values.images as FileList);
        const imageUrls = await Promise.all(imageFiles.map(fileToDataUrl));

        const propertyData: NewProperty = {
          ...values,
          userId: user.uid,
          keyFeatures: values.keyFeatures.split(',').map(s => s.trim()),
          images: imageUrls,
        };

        const response = await fetch('/api/properties', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(propertyData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to register property');
        }
        
        const result = await response.json();

        // Deduct balance after successful property creation
        await updateUserBalance(user.uid, user.walletBalance - LISTING_FEE);

        toast({
            title: 'Property Listed!',
            description: `Your property has been successfully listed with ID: ${result.id}. ₹${LISTING_FEE} has been deducted from your wallet.`,
        });

        router.push('/my-properties');

    } catch (error: any) {
        console.error('Failed to submit property:', error);
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'An unexpected error occurred.',
        });
    } finally {
        setIsLoading(false);
    }
  };
  
  const propertyType = form.watch('propertyType');

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sunny 3-Bedroom Family Home" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe your property..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g., 123 Maple Street" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                  />
                  <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g., Springfield" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                  />
              </div>

              <FormField
                control={form.control}
                name="listingType"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Listing Type</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="Sale" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            For Sale
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="Rent" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            For Rent
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="House">House</SelectItem>
                          <SelectItem value="Apartment">Apartment</SelectItem>
                          <SelectItem value="Condo">Condo</SelectItem>
                          <SelectItem value="Land">Land</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                          <SelectTrigger>
                              <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                          <SelectItem value="USD">USD ($)</SelectItem>
                          <SelectItem value="INR">INR (₹)</SelectItem>
                          </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {propertyType !== 'Land' && (
                  <>
                      <FormField
                          control={form.control}
                          name="bedrooms"
                          render={({ field }) => (
                          <FormItem>
                              <FormLabel>Bedrooms</FormLabel>
                              <FormControl>
                              <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                          )}
                      />
                      <FormField
                          control={form.control}
                          name="bathrooms"
                          render={({ field }) => (
                          <FormItem>
                              <FormLabel>Bathrooms</FormLabel>
                              <FormControl>
                              <Input type="number" {...field} />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                          )}
                      />
                  </>
                )}
              </div>
              
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormField
                      control={form.control}
                      name="area"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Area (sqft)</FormLabel>
                          <FormControl>
                              <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                  />
                  <FormField
                  control={form.control}
                  name="keyFeatures"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Key Features (comma-separated)</FormLabel>
                      <FormControl>
                          <Input
                          placeholder="e.g., updated kitchen, large backyard"
                          {...field}
                          />
                      </FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                      control={form.control}
                      name="contactNumber"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Contact Number</FormLabel>
                          <FormControl>
                              <Input type="tel" placeholder="e.g., +91 12345 67890" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                  />
                  <FormField
                      control={form.control}
                      name="images"
                      render={({ field: { onChange, value, ...rest } }) => (
                          <FormItem>
                              <FormLabel>Property Images</FormLabel>
                              <FormControl>
                                  <Input 
                                      type="file" 
                                      multiple
                                      accept="image/*"
                                      onChange={(e) => onChange(e.target.files)}
                                      className="pt-2"
                                      {...rest}
                                  />
                              </FormControl>
                              <FormMessage />
                          </FormItem>
                      )}
                  />
              </div>

              <Button type="submit" disabled={isLoading || !user} className="w-full">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 h-4 w-4" />
                )}
                Post Listing (Cost: ₹{LISTING_FEE})
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <AlertDialog open={showRechargeDialog} onOpenChange={setShowRechargeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Insufficient Balance</AlertDialogTitle>
            <AlertDialogDescription>
              Your wallet balance is too low to list a property. Please add funds to continue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push('/recharge')}>
              Recharge Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
