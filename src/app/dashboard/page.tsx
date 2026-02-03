'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/useAuthStore';
import { DollarSign, Package, MessageSquare, TrendingUp, Users, ShoppingCart } from 'lucide-react';
import { Listing } from '@/types';
import { useState, useEffect } from 'react';
import { listingService, orderService, dashboardService, userService } from '@/services/api';
import ListingCard from '@/components/cards/ListingCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { toast } from 'sonner';
import Cookies from 'js-cookie';

export default function DashboardPage() {
  const { user, login } = useAuthStore();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handleBecomeSeller = async () => {
      if (!user) return;
      setIsUpgrading(true);
      try {
          await userService.update(user.id, { role: 'seller' });
          
          const updatedUser = { ...user, role: 'seller' as const };
          
          // Update Cookie
          Cookies.set('user', JSON.stringify(updatedUser), { expires: 7 });
          
          // Update Store
          login(updatedUser);
          
          toast.success("Congratulations! You are now a Seller.");
      } catch (error) {
          console.error(error);
          toast.error("Failed to upgrade to seller.");
      } finally {
          setIsUpgrading(false);
      }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        // Fetch Stats
        const statsData = await dashboardService.getStats(user.role, user.id);
        
        let formattedStats: any[] = [];
        
        if (user.role === 'admin') {
           formattedStats = [
            { name: 'Total Users', value: statsData.total_users, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
            { name: 'Total Listings', value: statsData.total_listings, icon: Package, color: 'text-purple-600', bg: 'bg-purple-100' },
            { name: 'Total Orders', value: statsData.total_orders, icon: ShoppingCart, color: 'text-green-600', bg: 'bg-green-100' },
            { name: 'Revenue', value: `$${Number(statsData.revenue).toLocaleString()}`, icon: DollarSign, color: 'text-yellow-600', bg: 'bg-yellow-100' },
          ];
        } else if (user.role === 'seller') {
            formattedStats = [
            { name: 'Total Revenue', value: `$${Number(statsData.revenue).toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
            { name: 'Active Listings', value: statsData.active_listings, icon: Package, color: 'text-blue-600', bg: 'bg-blue-100' },
            { name: 'Unread Messages', value: statsData.unread_messages, icon: MessageSquare, color: 'text-purple-600', bg: 'bg-purple-100' },
            { name: 'Total Views', value: statsData.total_views, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-100' },
          ];
          
           // Fetch Listings for Seller
           const data: any = await listingService.getAll({ seller_id: user?.id });
           setMyListings(data.slice(0, 3));

        } else {
             formattedStats = [
              { name: 'My Orders', value: statsData.my_orders, icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-100' },
              { name: 'Wishlist', value: statsData.wishlist, icon: Package, color: 'text-purple-600', bg: 'bg-purple-100' },
              { name: 'Unread Messages', value: statsData.unread_messages, icon: MessageSquare, color: 'text-green-600', bg: 'bg-green-100' },
            ];
        }
        
        setStats(formattedStats);

      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {user?.name}! ({user?.role})</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.name}
              </CardTitle>
              <div className={`p-2 rounded-full ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {user?.role === 'seller' && (
            <div className="col-span-4">
               <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Recent Listings</h2>
                  <Link href="/dashboard/listings">
                    <Button variant="outline" size="sm">View All</Button>
                  </Link>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {isLoading ? (
                    <p>Loading...</p>
                  ) : (
                    myListings.map(listing => (
                      <ListingCard key={listing.id} listing={listing} />
                    ))
                  )}
               </div>
            </div>
        )}

        {user?.role === 'customer' && (
            <div className="col-span-4">
               <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100 mb-6">
                    <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-blue-900">Become a Seller</h3>
                            <p className="text-sm text-blue-700">Start selling your innovations and products on White Market today.</p>
                        </div>
                        <Button onClick={handleBecomeSeller} disabled={isUpgrading} className="bg-blue-600 hover:bg-blue-700">
                            {isUpgrading ? 'Processing...' : 'Upgrade to Seller Account'}
                        </Button>
                    </CardContent>
               </Card>

               <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Recent Orders</h2>
                  <Link href="/dashboard/orders">
                    <Button variant="outline" size="sm">View All</Button>
                  </Link>
               </div>
               <Card>
                   <CardContent className="p-6 text-center text-muted-foreground">
                       No recent orders found.
                   </CardContent>
               </Card>
            </div>
        )}

        <div className="col-span-3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                  <div className="text-center text-gray-500 py-4">No recent activity</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
