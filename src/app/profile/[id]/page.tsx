'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { userService, productService, Product } from '@/services/api';
import { Listing } from '@/types';
import ListingCard from '@/components/cards/ListingCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Calendar, Mail, Star, ChevronLeft } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';

// Helper to map API Product to UI Listing
const mapProductToListing = (p: Product): Listing => ({
  id: p.id,
  title: p.name,
  description: p.description || p.name,
  price: typeof p.price === 'string' ? parseFloat(p.price) : p.price,
  category: p.category,
  condition: p.condition || 'new',
  location: p.location || 'Online',
  images: [p.image || p.imageUrl || 'https://via.placeholder.com/400'],
  status: 'available', // Default
  seller: {
    id: p.seller_id || 'mock-seller',
    name: p.seller_name || 'White Market',
    email: p.seller_email || 'info@whitemarket.com',
    role: 'seller',
    created_at: new Date().toISOString(),
    rating: p.rating || 5.0,
    avatar: p.seller_avatar
  },
  created_at: p.created_at || new Date().toISOString(),
  views: p.reviewsCount ? parseInt(p.reviewsCount) : 0
});

export default function ProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [profileUser, setProfileUser] = useState<any>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        // Fetch user details
        const userData = await userService.getById(id as string);
        setProfileUser(userData);

        // Fetch user's products
        const productsData = await productService.getAll({ seller_id: id as string });
        if (Array.isArray(productsData)) {
          const mappedListings = productsData.map(mapProductToListing);
          setListings(mappedListings);
        }
      } catch (error) {
        console.error('Failed to fetch profile data', error);
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" className="mb-6 pl-0">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Skeleton className="h-64 w-full rounded-xl mb-4" />
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="lg:col-span-3">
            <Skeleton className="h-8 w-48 mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-2xl font-bold text-gray-900">User not found</h2>
        <Button variant="link" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button 
          variant="ghost" 
          className="mb-6 pl-0 hover:pl-2 transition-all" 
          onClick={() => router.back()}
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Profile Info */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-2xl p-6 sticky top-24">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-32 h-32 bg-gray-200 rounded-full overflow-hidden mb-4 border-4 border-white shadow-sm">
                  {profileUser.avatar ? (
                    <img src={profileUser.avatar} alt={profileUser.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-black text-white font-bold text-4xl">
                      {profileUser.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">{profileUser.name}</h1>
                <p className="text-gray-500 capitalize">{profileUser.role}</p>
              </div>

              <div className="space-y-4 text-sm text-gray-600">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{profileUser.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(profileUser.created_at).toLocaleDateString()}</span>
                </div>
                {/* Mock Location if not available in user object */}
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4" />
                  <span>United States</span> 
                </div>
                <div className="flex items-center gap-3">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>5.0 Rating</span>
                </div>
              </div>

              {currentUser?.id !== profileUser.id && (
                <div className="mt-8">
                  <Button className="w-full" onClick={() => router.push(`/dashboard/messages?user=${profileUser.id}`)}>
                    Contact User
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content - Listings */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Listings ({listings.length})</h2>
            </div>

            {listings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-2xl">
                <p className="text-gray-500 text-lg">No listings found for this user.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
