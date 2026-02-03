'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { innovationsService } from '@/services/api';

export default function InnovationsPage() {
  const [innovations, setInnovations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInnovations = async () => {
      try {
        const data = await innovationsService.getAll();
        setInnovations(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load innovations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInnovations();
  }, []);

  if (loading) {
    return <div className="p-12 text-center">Loading innovations...</div>;
  }

  if (error) {
    return <div className="p-12 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Innovations</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover the latest breakthroughs and creative solutions from our community.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {innovations.map((item, i) => (
          <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow group">
            <div className="h-48 overflow-hidden">
                <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>
            <CardContent className="p-6">
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full mb-3 inline-block">
                {item.category}
              </span>
              <h3 className="font-bold text-xl mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm">
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
