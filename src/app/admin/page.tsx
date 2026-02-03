'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, ShoppingBag, DollarSign, Flag } from 'lucide-react';

export default function AdminDashboardPage() {
  const stats = [
    { name: 'Total Users', value: '1,234', icon: Users, color: 'text-blue-500' },
    { name: 'Total Listings', value: '456', icon: ShoppingBag, color: 'text-green-500' },
    { name: 'Total Volume', value: 'MWK 45,231', icon: DollarSign, color: 'text-yellow-500' },
    { name: 'Pending Reports', value: '12', icon: Flag, color: 'text-red-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of the marketplace performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.name}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between border-b last:border-0 border-gray-100 pb-2 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs">
                      U{i}
                    </div>
                    <div>
                      <p className="text-sm font-medium">New User {i}</p>
                      <p className="text-xs text-gray-500">user{i}@example.com</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">2 hours ago</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between border-b last:border-0 border-gray-100 pb-2 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
                      <Flag className="w-4 h-4 text-red-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Inappropriate Content</p>
                      <p className="text-xs text-gray-500">Reported on Listing #{100+i}</p>
                    </div>
                  </div>
                  <span className="text-xs text-red-500 font-medium">Pending</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
