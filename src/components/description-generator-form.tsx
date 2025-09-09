'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2, Wand2, Copy } from 'lucide-react';
import { generatePropertyDescription } from '@/ai/flows/generate-property-description';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from './ui/separator';

const formSchema = z.object({
  propertyType: z.enum(['House', 'Apartment', 'Condo']),
  location: z.string().min(1, 'Location is required'),
  bedrooms: z.coerce.number().min(1, 'Must have at least 1 bedroom'),
  bathrooms: z.coerce.number().min(1, 'Must have at least 1 bathroom'),
  squareFootage: z.coerce.number().min(1, 'Square footage is required'),
  price: z.coerce.number().min(1, 'Price is required'),
  keyFeatures: z.string().min(1, 'At least one key feature is required'),
});

type FormValues = z.infer<typeof formSchema>;

export default function DescriptionGeneratorForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      propertyType: 'House',
      location: '',
      bedrooms: 3,
      bathrooms: 2,
      squareFootage: 2000,
      price: 500000,
      keyFeatures: 'Updated kitchen, large backyard, hardwood floors',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setDescription('');

    try {
      const result = await generatePropertyDescription({
        ...values,
        keyFeatures: values.keyFeatures.split(',').map((f) => f.trim()),
      });
      if (result.description) {
        setDescription(result.description);
      } else {
        throw new Error('Failed to generate description.');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Something went wrong. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(description);
    toast({ title: 'Copied!', description: 'Description copied to clipboard.' });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="propertyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="House">House</SelectItem>
                        <SelectItem value="Apartment">Apartment</SelectItem>
                        <SelectItem value="Condo">Condo</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., San Francisco, CA" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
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
              <FormField
                control={form.control}
                name="squareFootage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Square Footage</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="keyFeatures"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Key Features</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., updated kitchen, large backyard, hardwood floors"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Generate Description
            </Button>
          </form>
        </Form>

        {(isLoading || description) && <Separator className="my-8" />}

        {isLoading && (
          <div className="space-y-4">
            <div className="h-4 w-1/2 rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-full rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-full rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-3/4 rounded-full bg-muted animate-pulse" />
          </div>
        )}

        {description && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Generated Description</h3>
              <Button variant="ghost" size="icon" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <Textarea readOnly value={description} className="min-h-[150px] bg-secondary" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
