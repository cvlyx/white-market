'use client';

import { useState, useEffect } from 'react';
import { listingService } from '@/services/api';
import { Listing } from '@/types';
import ListingCard from '@/components/cards/ListingCard';
import { Button } from '@/components/ui/button';
import { PlusCircle, Search } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/store/useAuthStore';

import { toast } from 'sonner';

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchListings = async () => {
      if (!user) return;
      try {
        const data: any = await listingService.getAll({ seller_id: user.id });
        
        // Map API response to UI Listing structure
        const mappedListings = Array.isArray(data) ? data.map((item: any) => {
             // Parse images
             let images: string[] = [];
             if (item.images) {
               try {
                 const parsed = JSON.parse(item.images);
                 if (Array.isArray(parsed) && parsed.length > 0) images = parsed;
               } catch (e) {}
             }
             if (images.length === 0 && item.image) {
                images = [item.image];
             }
             if (images.length === 0 && item.imageUrl) {
                images = [item.imageUrl];
             }
             if (images.length === 0) {
                images = ['/placeholder-image.jpg'];
             }

             return {
                 ...item,
                 title: item.name,
                 price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
                 images: images,
                 seller: {
                    id: item.seller_id || user.id,
                    name: item.seller_name || user.name,
                    email: item.seller_email || user.email,
                    avatar: item.seller_avatar || user.avatar
                 }
             };
        }) : [];

        setListings(mappedListings); 
      } catch (error) {
        console.error('Failed to fetch listings', error);
        toast.error('Failed to load listings');
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [user]);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Listings</h1>
          <p className="text-muted-foreground">Manage your active and sold listings.</p>
        </div>
        <Link href="/dashboard/listings/create">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Listing
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
             <div key={i} className="space-y-3">
              <Skeleton className="h-[250px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
          <div className="mx-auto h-12 w-12 text-gray-300 mb-4">
            <Search className="h-full w-full" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No listings yet</h3>
          <p className="text-gray-500 mt-1 mb-6">You haven't listed any items for sale yet.</p>
          <Link href="/dashboard/listings/create">
            <Button>Start Selling</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
