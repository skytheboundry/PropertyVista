import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Construction, HardHat, Wrench } from "lucide-react";
import Link from "next/link";

export default function CareersPage() {
  const jobOpenings = [
    {
      title: "Civil Engineers",
      description: "Join our team of innovative engineers to design and oversee cutting-edge development projects.",
      icon: HardHat,
    },
    {
      title: "Builders & Construction Crew",
      description: "We are looking for skilled builders and construction workers to bring our architectural visions to life.",
      icon: Construction,
    },
    {
      title: "Materials Procurement",
      description: "Seeking specialists to manage the sourcing and supply of high-quality materials for our projects.",
      icon: Wrench,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-5xl py-12">
            <div className="text-center mb-12">
                <Briefcase className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Join Our Team
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground max-w-3xl mx-auto">
                    We are always looking for passionate and talented individuals to help us build the future of urban and rural communities.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {jobOpenings.map((job) => (
                    <Card key={job.title}>
                        <CardHeader className="items-center">
                            <div className="p-4 bg-primary/10 rounded-full">
                                <job.icon className="h-8 w-8 text-primary" />
                            </div>
                        </CardHeader>
                        <CardContent className="text-center">
                            <CardTitle className="text-xl font-headline">{job.title}</CardTitle>
                            <p className="mt-2 text-muted-foreground">
                                {job.description}
                            </p>
                            <Button asChild className="mt-6">
                                <Link href="#">Apply Now</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="mt-12 text-center">
                <CardContent className="p-8">
                    <h2 className="text-2xl font-bold font-headline">Don't See Your Role?</h2>
                    <p className="mt-2 text-muted-foreground">
                        We're always open to connecting with talented people. If you believe you have what it takes, send us your resume.
                    </p>
                    <Button asChild className="mt-6" size="lg">
                        <Link href="#">Contact HR</Link>
                    </Button>
                </CardContent>
            </Card>

        </div>
      </main>
      <Footer />
    </div>
  );
}
