
'use client';

import React from 'react';
import { Home, Music, Smartphone, Box, Sparkles, TrendingUp, Tag, Grid } from 'lucide-react';
import { Category } from '@/constants';

interface SidebarProps {
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeCategory, onCategoryChange }) => {
  const categories = [
    { name: Category.ALL, icon: Grid, count: 32 },
    { name: Category.HOME, icon: Home },
    { name: Category.MUSIC, icon: Music },
    { name: Category.PHONE, icon: Smartphone },
    { name: Category.STORAGE, icon: Box },
  ];

  const filters = [
    { name: 'New Arrivals', icon: Sparkles },
    { name: 'Exclusive Editions', icon: TrendingUp },
    { name: 'Archival Sales', icon: Tag },
  ];

  return (
    <aside className="space-y-16">
      <div>
        <h3 className="text-[10px] font-bold tracking-[0.3em] uppercase text-muted-foreground mb-10">
          Curated Categories
        </h3>
        <nav className="space-y-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => onCategoryChange(cat.name)}
              className={`group w-full flex items-center justify-between py-2 transition-all relative ${
                activeCategory === cat.name 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-4">
                <cat.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${activeCategory === cat.name ? 'text-primary' : 'text-gray-300'}`} />
                <span className="text-xs font-bold uppercase tracking-widest">{cat.name}</span>
              </div>
              {cat.count && (
                <span className={`text-[9px] font-black transition-all ${activeCategory === cat.name ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  /{cat.count}
                </span>
              )}
              {activeCategory === cat.name && (
                <div className="absolute -left-4 w-1 h-1 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="pt-12 border-t border-gray-100">
        <h3 className="text-[10px] font-bold tracking-[0.3em] uppercase text-muted-foreground mb-8">
          Filters
        </h3>
        <nav className="space-y-6">
          {filters.map((filter) => (
            <button
              key={filter.name}
              className="group w-full flex items-center gap-4 text-muted-foreground hover:text-primary transition-colors"
            >
              <filter.icon className="w-3.5 h-3.5 text-gray-300 group-hover:text-primary transition-colors" />
              <span className="text-[11px] font-bold uppercase tracking-wider">{filter.name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="p-8 bg-zinc-50 rounded-[2rem] border border-gray-100">
        <h4 className="text-xs font-bold mb-3 uppercase tracking-wider text-foreground">Join Member</h4>
        <p className="text-[10px] text-muted-foreground leading-relaxed mb-6">Unlock exclusive access to archival releases and secret sales.</p>
        <button className="w-full py-3 bg-white border border-gray-200 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-primary hover:text-white hover:border-primary transition-all text-foreground">
          Explore Plus
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
