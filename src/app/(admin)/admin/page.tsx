
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, HelpCircle, Users, LifeBuoy } from "lucide-react";
import { getTotalUsersCount, getServiceQueriesCount, getOpenSupportTicketsCount } from '@/lib/mock-data';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    serviceQueries: 0,
    openSupportTickets: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const [totalUsers, serviceQueries, openSupportTickets] = await Promise.all([
        getTotalUsersCount(),
        getServiceQueriesCount(),
        getOpenSupportTicketsCount(),
      ]);
      setStats({ totalUsers, serviceQueries, openSupportTickets });
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Total registered users
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Service Queries
            </CardTitle>
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.serviceQueries.toLocaleString()}</div>
             <p className="text-xs text-muted-foreground">
              Total service queries submitted
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Support Tickets</CardTitle>
            <LifeBuoy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openSupportTickets.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Active support conversations
            </p>
          </CardContent>
        </Card>
      </div>
       <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
        <Card>
            <CardContent className="p-6">
                <p>Activity feed coming soon...</p>
            </CardContent>
        </Card>
       </div>
    </div>
  );
}
