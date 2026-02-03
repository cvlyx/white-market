'use client';

import React, { useState, useEffect } from 'react';
import Hero from '@/components/layout/Hero';
import Sidebar from '@/components/layout/Sidebar';
import ListingCard from '@/components/cards/ListingCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Listing } from '@/types';
import { productService, Product } from '@/services/api';
import { Category } from '@/constants';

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
      rating: p.rating || 5.0
    },
    created_at: p.created_at || new Date().toISOString(),
    views: p.reviewsCount ? parseInt(p.reviewsCount) : 0
  };
};


export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string>(Category.ALL);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getAll();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load products.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = activeCategory === Category.ALL
    ? products
    : products.filter(p => p.category === activeCategory);

  // For recommendations, we can just take the first 3 products for now
  const recommendations = products.slice(0, 3);

  return (
    <div className="min-h-screen bg-white selection:bg-black selection:text-white">
      
      <main className="pb-32">
        <Hero />

        <div className="max-w-[1600px] mx-auto px-6 md:px-12 mt-32">
          <div className="flex flex-col xl:flex-row gap-24">
            <div className="xl:w-64 xl:flex-shrink-0">
               <Sidebar 
                activeCategory={activeCategory} 
                onCategoryChange={setActiveCategory} 
              />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-16">
                <div>
                  <h2 className="text-4xl font-black tracking-tight mb-2 uppercase">{activeCategory}</h2>
                  <p className="text-gray-400 text-sm font-medium italic">
                    {loading ? 'Loading...' : `Showing ${filteredProducts.length} curated pieces`}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                  <span>Sort by:</span>
                  <select className="bg-transparent text-black focus:outline-none cursor-pointer">
                    <option>Newest first</option>
                    <option>Price: Low to High</option>
                    <option>Most Popular</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-24">Loading products...</div>
              ) : error ? (
                <div className="text-center py-24 text-red-500">{error}</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-x-12 gap-y-24">
                  {filteredProducts.map(product => (
                    <ListingCard key={product.id} listing={mapProductToListing(product)} />
                  ))}
                  {filteredProducts.length === 0 && (
                     <div className="col-span-full text-center py-12 text-gray-400">
                        No products found in this category.
                     </div>
                  )}
                </div>
              )}

              {/* Enhanced Pagination */}
              <div className="mt-32 pt-16 border-t border-gray-100 flex items-center justify-between">
                <button className="group flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-black transition-all">
                  <div className="w-10 h-10 border border-gray-100 rounded-full flex items-center justify-center group-hover:border-black transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                  </div>
                  Previous Page
                </button>
                <div className="flex items-center gap-4">
                  {[1, 2, 3, '...', 12].map((page, i) => (
                    <button 
                      key={i} 
                      className={`w-10 h-10 text-[10px] font-black rounded-full transition-all ${page === 1 ? 'bg-black text-white' : 'text-gray-400 hover:text-black hover:bg-gray-50'}`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button className="group flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-black transition-all">
                  Next Page
                  <div className="w-10 h-10 border border-gray-100 rounded-full flex items-center justify-center group-hover:border-black transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Luxury Recommendations Section */}
          <section className="mt-64 relative">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
            
            <div className="flex items-end justify-between pt-24 mb-20">
              <div>
                <span className="text-[10px] font-bold text-gray-400 tracking-[0.3em] uppercase mb-4 block">Curated For You</span>
                <h2 className="text-5xl font-black tracking-tighter uppercase">Recommended Selection</h2>
              </div>
              <div className="flex gap-4 mb-2">
                <button className="p-4 border border-gray-100 rounded-full hover:bg-black hover:text-white transition-all active:scale-90">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button className="p-4 border border-gray-100 rounded-full hover:bg-black hover:text-white transition-all active:scale-90">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
               {recommendations.map(product => (
                  <ListingCard key={`rec-${product.id}`} listing={mapProductToListing(product)} />
               ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
