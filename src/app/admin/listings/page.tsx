'use client';

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminListingsPage() {
  const listings = [
    { id: 101, title: 'iPhone 13 Pro', seller: 'John Doe', price: 699, category: 'Electronics', status: 'active', date: '2023-05-20' },
    { id: 102, title: 'Leather Sofa', seller: 'Jane Smith', price: 450, category: 'Home', status: 'active', date: '2023-05-19' },
    { id: 103, title: 'Mountain Bike', seller: 'Mike Johnson', price: 300, category: 'Sports', status: 'sold', date: '2023-05-18' },
    { id: 104, title: 'MacBook Air', seller: 'Sarah Wilson', price: 850, category: 'Electronics', status: 'pending', date: '2023-05-17' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Listings Management</h1>
          <p className="text-muted-foreground">Monitor and manage all marketplace listings.</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input placeholder="Search listings..." className="pl-9" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Filter</Button>
          <Button variant="outline">Export</Button>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.map((listing) => (
              <TableRow key={listing.id}>
                <TableCell className="font-medium">{listing.title}</TableCell>
                <TableCell>{listing.seller}</TableCell>
                <TableCell>{listing.category}</TableCell>
                <TableCell>MWK {listing.price.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant={
                    listing.status === 'active' ? 'default' : 
                    listing.status === 'sold' ? 'secondary' : 'outline'
                  }>
                    {listing.status}
                  </Badge>
                </TableCell>
                <TableCell>{listing.date}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
