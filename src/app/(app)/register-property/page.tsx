import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import RegisterPropertyForm from "@/components/register-property-form";
import { Building } from "lucide-react";

export default function RegisterPropertyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-4xl py-12">
            <div className="text-center mb-10">
                <Building className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Register Your Property
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground">
                    Fill in the details below to list your property on our platform.
                </p>
            </div>
          <RegisterPropertyForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
