
'use client';

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { Search, ShoppingBag, Menu } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, checkAuth } = useAuthStore();
  const items = useCartStore((state) => state.items);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isAuthPage = pathname === '/login' || pathname === '/register';
  if (isAuthPage) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] bg-white/70 backdrop-blur-2xl border-b border-gray-100/50">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 h-24 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg group-hover:bg-primary/90 transition-colors">
              <span className="text-white font-bold text-xl">W</span>
            </div>
            <span className="text-xl font-black tracking-tighter uppercase text-primary">White Market</span>
          </Link>

          <nav className="hidden xl:flex items-center gap-10 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Link href="/marketplace" className="text-foreground transition-colors hover:text-primary">Collections</Link>
            <Link href="/innovations" className="hover:text-primary transition-colors">Innovations</Link>
            <Link href="/makers" className="hover:text-primary transition-colors">Makers</Link>
            <Link href="/journal" className="hover:text-primary transition-colors">Journal</Link>
          </nav>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden lg:flex items-center gap-2 group relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-0" />
            <input 
              type="text" 
              placeholder="SEARCH" 
              className="bg-transparent border-none outline-none text-[11px] font-bold uppercase tracking-wider text-muted-foreground placeholder:text-muted-foreground pl-6 focus:text-primary focus:placeholder:text-primary transition-colors w-24 focus:w-40 transition-all"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  router.push(`/marketplace?search=${e.currentTarget.value}`);
                }
              }}
            />
          </div>
          
          <Link href="/cart" className="flex items-center gap-2.5 p-1 transition-all group">
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-accent text-white text-[9px] flex items-center justify-center rounded-full font-bold">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider hidden lg:inline group-hover:text-primary transition-colors text-muted-foreground">Cart</span>
          </Link>

          <div className="flex items-center gap-3 pl-6 border-l border-gray-100 group relative">
             {isAuthenticated ? (
               <div className="flex items-center gap-3">
                 <Link href="/dashboard" className="w-9 h-9 rounded-full overflow-hidden border-2 border-transparent group-hover:border-primary transition-all">
                    <img 
                      src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=6D28D9&color=fff`} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                 </Link>
                 <button onClick={handleLogout} className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-red-500">
                   Logout
                 </button>
               </div>
             ) : (
               <div className="flex items-center gap-3">
                 <Link href="/login" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-primary">
                   Login
                 </Link>
                 <Link href="/register" className="px-4 py-2 bg-primary text-white rounded-full text-[10px] font-bold uppercase tracking-wider hover:bg-primary/90 transition-colors">
                   Sign Up
                 </Link>
               </div>
             )}
             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden ml-4">
               <Menu className="w-5 h-5" />
             </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
