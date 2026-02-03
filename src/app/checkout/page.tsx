'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { orderService, paymentService, API_URL } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { Label } from '@/components/ui/label';
import { formatPrice } from '@/lib/utils';

const shippingSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  zipCode: z.string().min(4, 'Valid ZIP code is required'),
  country: z.string().min(2, 'Country is required'),
});

type ShippingFormData = z.infer<typeof shippingSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, total, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
        email: user?.email || '',
        fullName: user?.name || ''
    }
  });

  const shippingCost = 0;
  const subtotal = total();
  const finalTotal = subtotal + shippingCost;

  if (items.length === 0) {
    return (
        <div className="container mx-auto py-24 px-4 text-center">
            <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
            <Button onClick={() => router.push('/marketplace')}>Go Shopping</Button>
        </div>
    );
  }

  const onSubmit = async (data: ShippingFormData) => {
    setIsProcessing(true);
    setError('');

    try {
      // 1. Create Order
      // Use user ID if logged in, otherwise use Guest User ID (2)
      const userId = user?.id || 2; 
      
      const orderData = {
                user_id: userId,
                total_amount: finalTotal,
        items: items.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price
        })),
        shipping_address: `${data.address}, ${data.city}, ${data.zipCode}, ${data.country}`
      };

      const orderResponse: any = await orderService.create(orderData);
      
      if (!orderResponse.success) {
        throw new Error(orderResponse.message || 'Failed to create order');
      }

      const publicKey = process.env.NEXT_PUBLIC_PAYCHANGU_PUBLIC_KEY || 'pub-test-HYSBQpa5K91mmXMHrjhkmC6mAjObPJ2u';
      const txRef = 'TX-' + Date.now() + '-' + orderResponse.order_id;

      // Always use Redirect Method for stability
      const paymentResponse: any = await paymentService.initiate({
        amount: finalTotal,
        email: data.email,
        order_id: orderResponse.order_id,
        currency: 'MWK',
        first_name: data.fullName.split(' ')[0],
        last_name: data.fullName.split(' ')[1] || '',
        callback_url: `${API_URL}/paychangu.php`,
        return_url: `${API_URL}/paychangu.php`
      });

      if (paymentResponse.status === 'success' && paymentResponse.data && paymentResponse.data.checkout_url) {
        clearCart();
        window.location.href = paymentResponse.data.checkout_url;
      } else if (paymentResponse.status === 'success' && paymentResponse.checkout_url) {
        // Handle cases where checkout_url is at root level
        clearCart();
        window.location.href = paymentResponse.checkout_url;
      } else {
        clearCart();
        // Fallback: Redirect to Orders Dashboard
        router.push('/dashboard/orders');
      }

    } catch (err: any) {
      console.error('Checkout failed', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto py-12 px-4 md:px-6 mt-16">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Secure Checkout</h1>
        <div className="flex items-center gap-2 text-sm text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
           <span>Secured by PayChangu</span>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Shipping Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input id="fullName" {...register('fullName')} />
                                {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" {...register('email')} />
                                {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Input id="address" {...register('address')} />
                            {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input id="city" {...register('city')} />
                                {errors.city && <p className="text-red-500 text-xs">{errors.city.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="zipCode">ZIP Code</Label>
                                <Input id="zipCode" {...register('zipCode')} />
                                {errors.zipCode && <p className="text-red-500 text-xs">{errors.zipCode.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <Input id="country" {...register('country')} />
                                {errors.country && <p className="text-red-500 text-xs">{errors.country.message}</p>}
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.name} x {item.quantity}</span>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                  </div>
              ))}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                size="lg" 
                type="submit" 
                form="checkout-form"
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Pay with PayChangu'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
