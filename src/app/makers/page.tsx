'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { makersService } from '@/services/api';

export default function MakersPage() {
  const [makers, setMakers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMakers = async () => {
      try {
        const data = await makersService.getAll();
        setMakers(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load makers. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMakers();
  }, []);

  if (loading) {
    return <div className="p-12 text-center">Loading makers...</div>;
  }

  if (error) {
    return <div className="p-12 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Meet the Makers</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The talented individuals behind the unique products on our platform.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {makers.map((maker, i) => (
          <Card key={i} className="text-center p-6 hover:shadow-lg transition-shadow">
            <Avatar className="w-24 h-24 mx-auto mb-4">
              <AvatarImage src={maker.image} />
              <AvatarFallback>{maker.name.substring(0, 2)}</AvatarFallback>
            </Avatar>
            <h3 className="font-bold text-lg mb-1">{maker.name}</h3>
            <p className="text-sm text-muted-foreground mb-4">{maker.role}</p>
            <div className="flex justify-center gap-2">
               <span className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded-full">{maker.specialty}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
