import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import DescriptionGeneratorForm from "@/components/description-generator-form";
import { Bot } from "lucide-react";

export default function GenerateDescriptionPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-4xl py-12">
            <div className="text-center mb-10">
                <Bot className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    AI Property Description Generator
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground">
                    Fill in the property details below and let our AI craft a compelling and engaging description for your listing.
                </p>
            </div>
          <DescriptionGeneratorForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
