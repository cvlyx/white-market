
'use client';

import React from 'react';
import { Search, ArrowDown } from 'lucide-react';

const Hero: React.FC = () => {
  return (
    <section className="relative w-full pt-20">
      <div className="relative h-[85vh] min-h-[600px] overflow-hidden">
        {/* Background Image Container with Ken Burns effect */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=2000" 
            className="w-full h-full object-cover animate-slow-zoom"
            alt="Interior"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/90" />
        </div>

        {/* Massive Text Overlay with Stroke Effect */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 select-none pointer-events-none">
          <h1 className="text-8xl md:text-[12rem] font-black text-white mix-blend-difference drop-shadow-sm opacity-95 tracking-tighter">
            WHITE
          </h1>
          <h1 className="text-8xl md:text-[12rem] font-black text-transparent stroke-white stroke-2 opacity-50 -mt-4 md:-mt-20 tracking-tighter">
            MARKET
          </h1>
        </div>

        {/* Floating Search Interface */}
        <div className="absolute bottom-20 left-0 right-0 z-20 px-4">
          <div className="max-w-5xl mx-auto flex flex-col items-center gap-8">
            <div className="w-full max-w-2xl">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-gray-100 to-gray-200 rounded-[2rem] blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
                <div className="relative flex items-center bg-white/70 backdrop-blur-2xl border border-white/50 rounded-[2rem] shadow-2xl overflow-hidden px-2 py-2">
                  <div className="pl-6 pr-4">
                    <Search className="w-5 h-5 text-gray-400" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Search curated collection..." 
                    className="flex-1 bg-transparent py-4 focus:outline-none text-sm font-medium placeholder:text-gray-400"
                  />
                  <button className="bg-black text-white px-8 py-4 rounded-[1.5rem] text-sm font-bold hover:bg-zinc-800 transition-all active:scale-95">
                    Search
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-2 text-gray-500 animate-bounce cursor-pointer">
              <span className="text-[10px] font-bold tracking-[0.3em] uppercase">Scroll to explore</span>
              <ArrowDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .stroke-white { -webkit-text-stroke: 1px white; }
        .stroke-2 { -webkit-text-stroke-width: 2px; }
        @keyframes slow-zoom {
          from { transform: scale(1); }
          to { transform: scale(1.1); }
        }
        .animate-slow-zoom {
          animation: slow-zoom 20s infinite alternate ease-in-out;
        }
      `}</style>
    </section>
  );
};

export default Hero;
