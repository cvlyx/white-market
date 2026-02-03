
'use client';

import React from 'react';
import { Twitter, Facebook, Linkedin, Instagram } from 'lucide-react';
import Link from 'next/link';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-100 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-8">
        {/* Newsletter / CTA */}
        <div className="bg-primary rounded-[40px] p-12 mb-24 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-md">
            <h2 className="text-4xl font-bold text-white mb-4 leading-tight">Ready to Get Our New Stuff?</h2>
            <p className="text-primary-foreground/80 text-sm">
              We'll listen to your needs, identify the best approach, and then create a bespoke smart lifestyle solution that's right for you.
            </p>
          </div>
          <div className="w-full max-w-sm">
            <div className="relative">
              <input 
                type="email" 
                placeholder="Your Email" 
                className="w-full bg-white px-6 py-4 rounded-full text-sm font-medium focus:outline-none text-foreground"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-8 py-2.5 rounded-full text-sm font-bold hover:bg-gray-800 transition-colors">
                Send
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-lg">
                <span className="text-white font-bold text-xl">W</span>
              </div>
              <span className="text-lg font-bold text-primary">White Market</span>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6 text-foreground">About</h4>
            <ul className="space-y-4 text-sm text-muted-foreground font-medium">
              <li><Link href="#" className="hover:text-primary transition-colors">Blog</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Meet The Team</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-foreground">Support</h4>
            <ul className="space-y-4 text-sm text-muted-foreground font-medium">
              <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Shipping</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Return</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div className="col-span-2 flex flex-col items-end">
            <h4 className="font-bold mb-6 text-foreground">Social Media</h4>
            <div className="flex gap-3">
              {[Twitter, Facebook, Linkedin, Instagram].map((Icon, i) => (
                <Link key={i} href="#" className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-white transition-all text-muted-foreground">
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-gray-100 text-[12px] text-muted-foreground font-medium gap-4">
          <p>Copyright © 2024 White Market. All Rights Reserved.</p>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
