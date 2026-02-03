'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { listingService, favoriteService, Product } from '@/services/api';
import { Listing } from '@/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { formatPrice, formatDate } from '@/lib/utils';
import { MapPin, MessageSquare, Share2, Heart, Flag, ChevronLeft, ShoppingCart } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import Link from 'next/link';
import { toast } from 'sonner';

  // Helper to map API Product to UI Listing
  const mapProductToListing = (p: Product): Listing & { colors?: string[] } => {
    // Parse images: if p.images is a JSON string or array, use it. Fallback to p.image
    let images: string[] = [];
    if (p.images) {
      if (Array.isArray(p.images)) {
        images = p.images;
      } else if (typeof p.images === 'string') {
        try {
          const parsed = JSON.parse(p.images);
          if (Array.isArray(parsed)) images = parsed;
          else images = [p.images];
        } catch {
          images = [p.images];
        }
      }
    } else if (p.image) {
      images = [p.image];
    } else if (p.imageUrl) {
      images = [p.imageUrl];
    } else {
      images = ['https://via.placeholder.com/400'];
    }

    // Parse colors
    let colors: string[] = [];
    if (p.colors) {
      if (Array.isArray(p.colors)) {
        colors = p.colors;
      } else if (typeof p.colors === 'string') {
        // Try JSON parse first, then comma split
        try {
           const parsed = JSON.parse(p.colors);
           if (Array.isArray(parsed)) colors = parsed;
           else colors = p.colors.split(',').map(c => c.trim());
        } catch {
           colors = p.colors.split(',').map(c => c.trim());
        }
      }
    }

    return {
      id: p.id,
      title: p.name,
      description: p.description || p.name, 
      price: typeof p.price === 'string' ? parseFloat(p.price) : p.price,
      category: p.category,
      condition: p.condition || 'new',
      location: p.location || 'Online',
      images: images,
      colors: colors,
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
    };
  };

export default function ListingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [listing, setListing] = useState<(Listing & { colors?: string[] }) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const product: Product = await listingService.getById(id as string);
        if (product) {
            setListing(mapProductToListing(product));
            
            // Check if favorite
            if (user?.id) {
                try {
                    const favData = await favoriteService.check(user.id, product.id);
                    setIsFavorite(favData.is_favorite);
                } catch (e) {
                    console.error("Failed to check favorite", e);
                }
            }
        } else {
            setListing(null);
        }
      } catch (error) {
        console.error('Failed to fetch listing details', error);
        setListing(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListing();
  }, [id, user]);

  const handleContactSeller = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/marketplace/${id}`);
      return;
    }
    // Navigate to messages with seller
    router.push(`/dashboard/messages?seller=${listing?.seller.id}&listing=${listing?.id}`);
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated || !user || !listing) {
        router.push(`/login?redirect=/marketplace/${id}`);
        return;
    }

    setIsFavoriteLoading(true);
    try {
        if (isFavorite) {
            await favoriteService.remove(user.id, listing.id);
            setIsFavorite(false);
            toast.success('Removed from favorites');
        } else {
            await favoriteService.add(user.id, listing.id);
            setIsFavorite(true);
            toast.success('Added to favorites');
        }
    } catch (error) {
        toast.error('Failed to update favorites');
    } finally {
        setIsFavoriteLoading(false);
    }
  };

  const handleShare = () => {
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
          toast.success('Link copied to clipboard');
      }).catch(() => {
          toast.error('Failed to copy link');
      });
  };

  const handleAddToCart = () => {
    if (!listing) return;
    addItem({
        id: listing.id,
        name: listing.title,
        price: listing.price,
        image: listing.images[0] || '/placeholder-image.jpg',
        quantity: 1,
        seller_id: listing.seller.id
    });
    toast.success('Added to cart');
  };

  const handleBuyNow = () => {
    if (!listing) return;
    handleAddToCart();
    router.push('/checkout');
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-2xl font-bold text-gray-900">Listing not found</h2>
        <Button variant="link" onClick={() => router.push('/marketplace')}>
          Back to Marketplace
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button 
          variant="ghost" 
          className="mb-4 pl-0 hover:pl-2 transition-all" 
          onClick={() => router.back()}
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square relative overflow-hidden rounded-2xl bg-gray-100 border border-gray-100">
              <img 
                src={listing.images[activeImage] || '/placeholder-image.jpg'} 
                onError={(e) => { e.currentTarget.src = '/placeholder-image.jpg'; }}
                alt={listing.title} 
                className="w-full h-full object-cover"
              />
              {listing.status === 'sold' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl border-4 border-white px-6 py-2 transform -rotate-12">SOLD</span>
                </div>
              )}
            </div>
            {listing.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {listing.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${activeImage === idx ? 'border-black' : 'border-transparent'}`}
                  >
                    <img 
                      src={img} 
                      onError={(e) => { e.currentTarget.src = '/placeholder-image.jpg'; }}
                      alt={`${listing.title} ${idx + 1}`} 
                      className="w-full h-full object-cover" 
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500 mb-1">{listing.category}</p>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {listing.location}
                  </div>
                  <span>•</span>
                  <span>Posted {formatDate(listing.created_at)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-full" onClick={handleShare}>
                  <Share2 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className={`rounded-full ${isFavorite ? 'bg-red-50 border-red-200 text-red-500' : ''}`}
                  onClick={toggleFavorite}
                  disabled={isFavoriteLoading}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </Button>
              </div>
            </div>

            <div className="text-4xl font-bold text-gray-900 mb-6">{formatPrice(listing.price)}</div>

            {/* Colors Section */}
            {listing.colors && listing.colors.length > 0 && (
               <div className="mb-6">
                 <h3 className="text-sm font-semibold text-gray-900 mb-2">Available Colors:</h3>
                 <div className="flex flex-wrap gap-2">
                   {listing.colors.map((color, idx) => (
                     <Badge key={idx} variant="outline" className="text-sm py-1 px-3">
                       {color}
                     </Badge>
                   ))}
                 </div>
               </div>
            )}

            <div className="prose prose-sm max-w-none text-gray-600 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="whitespace-pre-line">{listing.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-lg">
                <span className="block text-sm text-gray-500 mb-1">Condition</span>
                <span className="font-medium capitalize">{listing.condition.replace('-', ' ')}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <span className="block text-sm text-gray-500 mb-1">Status</span>
                <span className={`font-medium capitalize ${listing.status === 'available' ? 'text-green-600' : 'text-red-600'}`}>
                  {listing.status}
                </span>
              </div>
            </div>

            {/* Seller Info */}
            <div className="border-t border-b border-gray-100 py-6 mb-8">
              <h3 className="text-lg font-semibold mb-4">Seller Information</h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden">
                    {listing.seller.avatar ? (
                      <img src={listing.seller.avatar} alt={listing.seller.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-black text-white font-bold text-lg">
                        {listing.seller.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{listing.seller.name}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <span className="text-yellow-400 mr-1">★</span>
                      <span>{listing.seller.rating || 'New Seller'}</span>
                      <span className="mx-1">•</span>
                      <span>Member since {new Date(listing.seller.created_at).getFullYear()}</span>
                    </div>
                  </div>
                </div>
                <Link href={`/profile/${listing.seller.id}`}>
                  <Button variant="outline" size="sm">View Profile</Button>
                </Link>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Button 
                    size="lg" 
                    className="w-full text-base py-6 bg-blue-600 hover:bg-blue-700 text-white" 
                    onClick={handleBuyNow}
                    disabled={listing.status !== 'available'}
                >
                    Buy Now
                </Button>
                <Button 
                    variant="secondary"
                    size="lg" 
                    className="w-full text-base py-6 border-2 border-black bg-white hover:bg-gray-100 text-black" 
                    onClick={handleAddToCart}
                    disabled={listing.status !== 'available'}
                >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                </Button>
              </div>
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full text-base py-6"
                onClick={handleContactSeller}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Contact Seller
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
