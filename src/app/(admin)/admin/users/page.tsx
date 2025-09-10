
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminUsersPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Manage Users</h1>
       <Card>
            <CardHeader>
                <CardTitle>All Users</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <p>User management interface coming soon...</p>
            </CardContent>
        </Card>
    </div>
  );
}
