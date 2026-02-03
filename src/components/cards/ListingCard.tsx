
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Star, ShoppingBag, Check, Heart } from 'lucide-react';
import { Listing } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { favoriteService } from '@/services/api';
import { toast } from 'sonner';

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [added, setAdded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((state) => state.addItem);
  const { user } = useAuthStore();

  const [imgSrc, setImgSrc] = useState(listing.images?.[0] || '/placeholder-image.jpg');

  useEffect(() => {
    const checkFavorite = async () => {
        if (user?.id && listing.id) {
            try {
                const res = await favoriteService.check(user.id, listing.id);
                if (res && res.is_favorite) {
                    setIsLiked(true);
                }
            } catch (error) {
                // Silent fail
            }
        }
    };
    checkFavorite();
  }, [user?.id, listing.id]);

  if (!listing) {
    return null;
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
        toast.error('Please login to like items');
        return;
    }

    // Optimistic update
    const previousState = isLiked;
    setIsLiked(!isLiked);

    try {
        if (previousState) {
            await favoriteService.remove(user.id, listing.id);
            toast.success('Removed from favorites');
        } else {
            await favoriteService.add(user.id, listing.id);
            toast.success('Added to favorites');
        }
    } catch (error) {
        setIsLiked(previousState);
        toast.error('Failed to update favorite');
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    
    addItem({
      id: parseInt(listing.id),
      name: listing.title,
      price: Number(listing.price),
      image: listing.images?.[0] || '/placeholder-image.jpg',
      seller_id: listing.seller?.id ? parseInt(listing.seller.id) : undefined
    });
    
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Safe fallback for images
  // const imageUrl = listing.images && listing.images.length > 0 ? listing.images[0] : '/placeholder-image.jpg';
  
  // Mock rating/reviews if not present in Listing type (it has seller.rating but maybe not listing specific)
  const rating = listing.seller?.rating || 5.0;
  const reviewsCount = `${listing.views || 0} views`;

  return (
    <Link href={`/marketplace/${listing.id}`} className="block">
      <div 
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group flex flex-col perspective-1000 cursor-pointer"
      >
        <div className="relative aspect-[4/5] bg-[#F3F4F6] rounded-[3rem] mb-6 overflow-hidden transition-all duration-700 ease-out group-hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.12)]">
          {/* Parallax Background Layer */}
          <div 
            className="absolute inset-0 bg-[#E5E7EB] opacity-40 transition-transform duration-300 ease-out"
            style={{ 
              transform: `translate(${mousePos.x * 20}px, ${mousePos.y * 20}px) scale(1.1)`,
            }}
          />
          
          {/* Decorative elements */}
          <div className="absolute top-8 left-8 z-10">
            <span className="px-3 py-1 bg-white/80 backdrop-blur-sm rounded-full text-[10px] font-bold text-black tracking-widest uppercase shadow-sm">
              {listing.category}
            </span>
            {listing.condition === 'new' && (
               <span className="ml-2 px-3 py-1 bg-black text-white rounded-full text-[10px] font-bold tracking-widest uppercase shadow-sm">
                 NEW
               </span>
            )}
          </div>

          <div className="absolute top-8 right-8 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-2">
             <button 
               onClick={handleLike}
               className={`p-3 rounded-full transition-all duration-300 hover:scale-110 ${isLiked ? 'bg-red-500 text-white' : 'bg-white text-gray-900 hover:bg-gray-100'}`}
             >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
             </button>
             <button 
               onClick={handleAddToCart}
               className={`p-3 rounded-full transition-all duration-300 hover:scale-110 ${added ? 'bg-accent text-white' : 'bg-primary text-white'}`}
             >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
             </button>
          </div>

          {/* Main Product Image with Zoom */}
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <img 
              src={imgSrc} 
              onError={() => setImgSrc('/placeholder-image.jpg')}
              alt={listing.title}
              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-1000 cubic-bezier(0.16, 1, 0.3, 1)"
              style={{
                transform: `translate(${mousePos.x * -10}px, ${mousePos.y * -10}px) scale(${mousePos.x !== 0 ? 1.1 : 1})`,
              }}
            />
          </div>
        </div>

        <div className="px-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold tracking-tight text-gray-900 group-hover:text-black transition-colors line-clamp-1">{listing.title}</h3>
            <span className="text-xl font-medium text-gray-900">{formatPrice(Number(listing.price))}</span>
          </div>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-black text-black" />
              <span className="text-xs font-bold">{rating.toFixed(1)}</span>
            </div>
            <span className="text-xs text-gray-400 font-medium">{reviewsCount}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
