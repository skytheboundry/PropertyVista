import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Building, Trees } from "lucide-react";
import Image from "next/image";

export default function DevelopmentPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-5xl py-12">
            <div className="text-center mb-12">
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Urban and Rural Development
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground max-w-3xl mx-auto">
                    Sharing knowledge and building sustainable communities for a better future. Explore our insights on modern development practices.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                    <Image
                        src="https://picsum.photos/600/400?random=20"
                        alt="Urban Development"
                        width={600}
                        height={400}
                        className="rounded-t-lg object-cover"
                        data-ai-hint="city skyline"
                    />
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <Building className="h-8 w-8 text-primary" />
                            <h2 className="text-2xl font-bold font-headline">Urban Development</h2>
                        </div>
                        <p className="text-muted-foreground">
                            Discover the latest trends in urban planning, smart cities, and sustainable architecture. We focus on creating livable, efficient, and beautiful urban spaces.
                        </p>
                    </CardContent>
                </Card>
                <Card>
                     <Image
                        src="https://picsum.photos/600/400?random=21"
                        alt="Rural Development"
                        width={600}
                        height={400}
                        className="rounded-t-lg object-cover"
                        data-ai-hint="rural landscape"
                    />
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <Trees className="h-8 w-8 text-primary" />
                            <h2 className="text-2xl font-bold font-headline">Rural Development</h2>
                        </div>
                        <p className="text-muted-foreground">
                            Learn about our initiatives in rural areas, focusing on community empowerment, modern agriculture, and preserving natural landscapes while promoting growth.
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card className="mt-12">
                <CardContent className="p-6">
                    <h2 className="text-2xl font-bold font-headline text-center mb-6">Our Knowledge Base</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
                        <div>
                            <h3 className="font-semibold text-lg">Infrastructure</h3>
                            <p className="text-muted-foreground text-sm mt-1">Building the backbone of modern communities.</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Sustainability</h3>
                            <p className="text-muted-foreground text-sm mt-1">Eco-friendly practices for a greener tomorrow.</p>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Community Planning</h3>
                            <p className="text-muted-foreground text-sm mt-1">Designing spaces that foster connection and well-being.</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

        </div>
      </main>
      <Footer />
    </div>
  );
}
