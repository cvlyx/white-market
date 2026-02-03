'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { journalService } from '@/services/api';

export default function JournalPage() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJournal = async () => {
      try {
        const data = await journalService.getAll();
        setEntries(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load journal entries. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchJournal();
  }, []);

  if (loading) {
    return <div className="p-12 text-center">Loading journal...</div>;
  }

  if (error) {
    return <div className="p-12 text-center text-red-500">{error}</div>;
  }

  // Find the featured entry, or default to the first one if none marked as featured
  // In SQL, boolean might come back as 1/0 or true/false depending on driver config
  const featuredEntry = entries.find((e: any) => e.is_featured == 1 || e.is_featured === true) || entries[0];
  
  // Filter out the featured one from the main list so it doesn't appear twice
  const regularEntries = entries.filter((e: any) => e.id !== featuredEntry?.id);

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">The Journal</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Stories, tips, and insights from the world of design and craftsmanship.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {featuredEntry && (
          <div className="md:col-span-2 relative h-[400px] rounded-2xl overflow-hidden group cursor-pointer">
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors z-10" />
              <img src={featuredEntry.image} alt={featuredEntry.title} className="w-full h-full object-cover" />
              <div className="absolute bottom-0 left-0 p-8 z-20 text-white">
                  <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold mb-4 inline-block">FEATURED</span>
                  <h2 className="text-3xl font-bold mb-2">{featuredEntry.title}</h2>
                  <p className="text-gray-200 mb-4 max-w-xl">{featuredEntry.excerpt}</p>
                  <Button variant="secondary">Read Article</Button>
              </div>
          </div>
        )}

        {regularEntries.map((item, i) => (
          <Card key={i} className="flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow">
            <div className="md:w-1/3 h-48 md:h-auto overflow-hidden">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <CardContent className="flex-1 p-6 flex flex-col justify-center">
              <span className="text-xs font-bold text-primary mb-2">{item.category}</span>
              <h3 className="font-bold text-xl mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                {item.excerpt}
              </p>
              <Link href="#" className="text-sm font-bold underline decoration-2 decoration-primary underline-offset-4 hover:text-primary">
                Read More
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
