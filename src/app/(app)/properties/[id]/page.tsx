

'use client';

import Image from 'next/image';
import { notFound, useParams } from 'next/navigation';
import { BedDouble, Bath, LandPlot, MapPin, CheckCircle, Edit } from 'lucide-react';
import { getPropertyById, getConversationForProperty, getUserById, getConversationById } from '@/lib/mock-data';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import ContactForm from '@/components/contact-form';
import { Card, CardContent } from '@/components/ui/card';
import type { Currency, Property, ConversationParticipant, Conversation } from '@/lib/types';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import ChatWindow from '@/components/chat-window';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Link from 'next/link';

const currencySymbols: Record<Currency, string> = {
    USD: '$',
    INR: '₹',
};

export default function PropertyDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [agent, setAgent] = useState<ConversationParticipant | null>(null);
  const { user } = useAuth();
  
  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        if (id) {
            const prop = await getPropertyById(id);
            if (prop) {
                setProperty(prop);
                const agentData = await getUserById(prop.userId);
                if (agentData) {
                    setAgent({
                        uid: agentData.uid,
                        displayName: agentData.displayName,
                        photoURL: agentData.photoURL,
                    });
                }
                
                // Check if a conversation already exists
                if (user && agentData && user.uid !== agentData.uid) {
                    const existingConvo = await getConversationForProperty(user.uid, agentData.uid, id);
                    if (existingConvo) {
                        setConversation(existingConvo);
                    }
                }
            }
        }
        setLoading(false);
    }
    fetchData();
  }, [id, user]);

  if (loading) {
      return <div>Loading...</div>;
  }

  if (!property || !agent) {
    notFound();
  }
  
  const currencySymbol = currencySymbols[property.currency] || '$';
  const isOwner = user?.uid === property.userId;

  const handleInquirySuccess = async (newConversationId: string) => {
      const newConvo = await getConversationById(newConversationId);
      setConversation(newConvo);
      setIsChatOpen(true);
  };
  
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-7xl py-8 md:py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-4">
                  <Carousel className="w-full">
                    <CarouselContent>
                      {property.images.map((src, index) => (
                        <CarouselItem key={index}>
                          <div className="relative h-96 w-full">
                            <Image
                              src={src}
                              alt={`${property.title} - Image ${index + 1}`}
                              data-ai-hint="house interior"
                              width={1200}
                              height={600}
                              className="rounded-lg object-cover w-full h-full"
                            />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </Carousel>
                </CardContent>
              </Card>

              <Card className="mt-8">
                <CardContent className="p-6">
                  <Badge>{property.propertyType}</Badge>
                  <h1 className="mt-4 font-headline text-3xl font-bold md:text-4xl">{property.title}</h1>
                  <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-5 w-5" />
                    <span>{property.address}</span>
                  </div>
                  <p className="mt-4 text-4xl font-bold text-primary">{currencySymbol}{property.price.toLocaleString()}</p>
                  
                  <Separator className="my-6" />

                  <div className="grid grid-cols-2 gap-4 text-lg sm:grid-cols-3">
                    <div className="flex items-center gap-3">
                      <BedDouble className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-semibold">{property.bedrooms}</p>
                        <p className="text-sm text-muted-foreground">Bedrooms</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Bath className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-semibold">{property.bathrooms}</p>
                        <p className="text-sm text-muted-foreground">Bathrooms</p>                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <LandPlot className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-semibold">{property.area.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">sqft</p>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div>
                    <h2 className="text-2xl font-bold">About this property</h2>
                    <p className="mt-4 text-muted-foreground">{property.description}</p>
                  </div>
                  
                  <Separator className="my-6" />

                  <div>
                    <h2 className="text-2xl font-bold">Key Features</h2>
                    <ul className="mt-4 grid grid-cols-1 gap-2 text-muted-foreground sm:grid-cols-2">
                      {property.keyFeatures.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                {isOwner ? (
                    <Card>
                        <CardContent className="p-6 text-center">
                            <h3 className="text-lg font-semibold">This is your listing.</h3>
                            <p className="text-sm text-muted-foreground mt-2">Manage your property details and settings.</p>
                            <Button asChild className="w-full mt-4">
                                <Link href={`/my-properties/edit/${id}`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Manage Your Listing
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <ContactForm 
                            propertyId={id} 
                            agentId={property.userId} 
                            propertyTitle={property.title}
                            onInquirySuccess={handleInquirySuccess} 
                        />
                        {conversation && (
                        <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full mt-4">
                                    Open Chat
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="p-0 max-w-lg h-[70vh] flex flex-col">
                                <DialogHeader className="sr-only">
                                <DialogTitle>Chat with {agent.displayName}</DialogTitle>
                                </DialogHeader>
                                {agent && 
                                <ChatWindow 
                                    conversation={conversation}
                                    otherParticipant={agent}
                                    onClose={() => setIsChatOpen(false)}
                                />
                                }
                            </DialogContent>
                        </Dialog>
                        )}
                    </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
