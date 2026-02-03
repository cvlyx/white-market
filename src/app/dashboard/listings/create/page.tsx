'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { listingService } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const listingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Price must be a positive number',
  }),
  category: z.string().min(1, 'Please select a category'),
  condition: z.string().min(1, 'Please select condition'),
  location: z.string().min(2, 'Location is required'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
});

type ListingFormData = z.infer<typeof listingSchema>;

export default function CreateListingPage() {
  const { user } = useAuthStore();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [colors, setColors] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImageFiles(prev => [...prev, ...files]);
      const newUrls = files.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...newUrls]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ListingFormData) => {
    if (!user) {
        toast.error("You must be logged in to create a listing");
        return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('seller_id', String(user.id));
      formData.append('name', data.title);
      formData.append('price', data.price);
      formData.append('category', data.category);
      formData.append('description', data.description);
      formData.append('stock', '1');
      formData.append('condition', data.condition);
      formData.append('location', data.location);
      formData.append('colors', colors);
      
      // Append first image as 'image' for backward compatibility
      if (imageFiles.length > 0) {
        formData.append('image', imageFiles[0]);
      }

      // Append all images as 'images[]'
      imageFiles.forEach((file) => {
        formData.append('images[]', file);
      });

      await listingService.create(formData);
      toast.success("Listing created successfully!");
      router.push('/dashboard/listings');
    } catch (error) {
      console.error('Failed to create listing', error);
      toast.error("Failed to create listing");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Create New Listing</h1>
        <p className="text-muted-foreground">Fill in the details to list your item for sale.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Images Section */}
        <div className="space-y-4">
          <Label>Product Images</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {previewUrls.map((url, index) => (
              <div key={index} className="relative aspect-square rounded-lg border-2 border-dashed border-gray-200 overflow-hidden group">
                <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            
            <label className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 cursor-pointer transition-colors bg-gray-50 hover:bg-gray-100">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                <p className="text-xs text-gray-500 text-center px-2">Click to upload images</p>
              </div>
              <Input 
                type="file" 
                className="hidden" 
                accept="image/*" 
                multiple
                onChange={handleImageUpload} 
              />
            </label>
          </div>
          <p className="text-xs text-muted-foreground">Upload up to 5 images. First image will be the main image.</p>
        </div>

        {/* Colors Section */}
        <div className="space-y-2">
           <Label htmlFor="colors">Available Colors</Label>
           <Input
              id="colors"
              placeholder="e.g. Red, Blue, Black (Comma separated)"
              value={colors}
              onChange={(e) => setColors(e.target.value)}
           />
           <p className="text-xs text-muted-foreground">Enter available colors separated by commas.</p>
        </div>

        {/* Basic Info */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="e.g. Vintage Canon Camera" {...register('title')} />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price ($)</Label>
              <Input id="price" type="number" placeholder="0.00" {...register('price')} />
              {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <select 
                id="category" 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...register('category')}
              >
                <option value="">Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Clothing">Clothing</option>
                <option value="Vehicles">Vehicles</option>
                <option value="Books">Books</option>
                <option value="Sports">Sports</option>
                <option value="Art">Art</option>
              </select>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="condition">Condition</Label>
              <select 
                id="condition" 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...register('condition')}
              >
                <option value="">Select condition</option>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
              {errors.condition && <p className="text-red-500 text-sm mt-1">{errors.condition.message}</p>}
            </div>
             <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" placeholder="e.g. New York, NY" {...register('location')} />
              {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description" 
              placeholder="Describe your item in detail..." 
              className="h-32"
              {...register('description')} 
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Listing'}
          </Button>
        </div>
      </form>
    </div>
  );
}
