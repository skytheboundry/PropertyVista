
import EditProfileForm from "@/components/edit-profile-form";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 bg-secondary">
        <div className="container mx-auto max-w-2xl py-12">
            <div className="text-center mb-10">
                <Settings className="mx-auto h-12 w-12 text-primary" />
                <h1 className="mt-4 text-4xl font-extrabold tracking-tight font-headline lg:text-5xl">
                    Your Settings
                </h1>
                <p className="mt-3 text-lg leading-8 text-muted-foreground">
                    Manage your account details and preferences.
                </p>
            </div>
          <EditProfileForm />
        </div>
      </main>
    </div>
  );
}
