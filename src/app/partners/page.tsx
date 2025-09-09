import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, HardHat, Scale, Handshake } from "lucide-react";

export default function PartnersPage() {
  const partners = [
    {
      title: "Partnered Companies",
      description: "We collaborate with leading construction and development firms to deliver excellence.",
      icon: Building2,
    },
    {
      title: "Consulting Engineers",
      description: "Our network of experienced civil engineers ensures structural integrity and innovative design.",
      icon: HardHat,
    },
    {
      title: "Legal Experts",
      description: "We work with top-tier lawyers to navigate the complexities of real estate and development law.",
      icon: Scale,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-5xl py-12">
            <div className="text-center mb-12">
                <Handshake className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Our Valued Partners
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground max-w-3xl mx-auto">
                    Building strong relationships with industry leaders to ensure the success of our projects.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {partners.map((partner) => (
                    <Card key={partner.title}>
                        <CardHeader className="items-center">
                            <div className="p-4 bg-primary/10 rounded-full">
                                <partner.icon className="h-8 w-8 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="text-center">
                            <CardTitle className="text-xl font-headline">{partner.title}</CardTitle>
                            <p className="mt-2 text-muted-foreground">
                                {partner.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
