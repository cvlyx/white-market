'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { listingService, Product } from '@/services/api';
import { Listing } from '@/types';
import ListingCard from '@/components/cards/ListingCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Category } from '@/constants';

// Helper to map API Product to UI Listing
const mapProductToListing = (p: Product): Listing => {
  // Handle multiple images
  let images: string[] = [];
  if (p.images) {
    if (Array.isArray(p.images)) {
      images = p.images;
    } else if (typeof p.images === 'string') {
      try {
        const parsed = JSON.parse(p.images);
        if (Array.isArray(parsed) && parsed.length > 0) images = parsed;
      } catch (e) {
        // If not JSON, assume it's a single URL string
        if (p.images.length > 0) images = [p.images];
      }
    }
  }

  // Fallback to single image field
  if (images.length === 0) {
    const candidate = (typeof p.image === 'string' ? p.image : '') || (typeof p.imageUrl === 'string' ? p.imageUrl : '');
    const isValidUrl = typeof candidate === 'string' && (candidate.startsWith('http://') || candidate.startsWith('https://') || candidate.startsWith('/'));
    if (isValidUrl) {
      images = [candidate];
    }
  }

  // Final fallback
  if (images.length === 0) {
    images = ['/placeholder-image.jpg'];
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
    status: 'available',
    seller: {
      id: p.seller_id || 'mock-seller',
      name: p.seller_name || 'White Market',
      email: p.seller_email || 'info@whitemarket.com',
      avatar: p.seller_avatar,
      role: 'seller',
      created_at: new Date().toISOString(),
      rating: p.rating || 5.0,
    },
    created_at: p.created_at || new Date().toISOString(),
    views: p.reviewsCount ? parseInt(p.reviewsCount) : 0,
  };
};

export default function MarketplacePage() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || Category.ALL;
  const initialSearch = searchParams.get('search') || searchParams.get('q') || '';

  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  // Update searchTerm when URL changes
  useEffect(() => {
    const search = searchParams.get('search') || searchParams.get('q') || '';
    if (search !== searchTerm) {
      setSearchTerm(search);
    }
  }, [searchParams]);

  const categories = [Category.ALL, Category.HOME, Category.MUSIC, Category.PHONE, Category.STORAGE];

  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        // Fetch all products
        // In a real app, we should pass filters to the API to reduce data transfer
        // But our simple PHP endpoint currently returns all products
        const products: Product[] = await listingService.getAll();
        
        let filteredProducts = products;
        
        // Client-side filtering (until backend supports it)
        if (selectedCategory !== Category.ALL) {
          filteredProducts = filteredProducts.filter((p) => p.category === selectedCategory);
        }
        if (searchTerm) {
          const lowerTerm = searchTerm.toLowerCase();
          filteredProducts = filteredProducts.filter((p) => 
            p.name.toLowerCase().includes(lowerTerm) || 
            (p.description && p.description.toLowerCase().includes(lowerTerm))
          );
        }
        
        // Map to Listing interface
        const mappedListings = filteredProducts.map(mapProductToListing);
        setListings(mappedListings);
      } catch (error) {
        console.error('Failed to fetch listings', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [selectedCategory, searchTerm]); // Re-fetch when filters change

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is already handled by state + useEffect
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
            <p className="text-gray-500 mt-1">Find the best items in your community</p>
          </div>
          
          <div className="flex w-full md:w-auto gap-2">
            <form onSubmit={handleSearch} className="relative w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
            <Button variant="outline" size="icon">
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Categories Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-6 gap-2 no-scrollbar">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="whitespace-nowrap rounded-full"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="mx-auto h-24 w-24 text-gray-300 mb-4">
              <Search className="h-full w-full" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No items found</h3>
            <p className="text-gray-500 mt-1">Try adjusting your search or category filters.</p>
            <Button 
              variant="link" 
              onClick={() => {
                setSelectedCategory(Category.ALL);
                setSearchTerm('');
              }}
              className="mt-2"
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
