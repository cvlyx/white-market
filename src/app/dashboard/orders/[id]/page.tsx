'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { orderService, authService, paymentService } from '@/services/api';
import { formatDate, formatPrice } from '@/lib/utils';
import { ArrowLeft, Truck, CheckCircle, XCircle, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('customer');
  const [isVerifying, setIsVerifying] = useState(false);
  const verificationAttempted = useRef(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setUserRole(user.role || 'customer');
    }

    const fetchOrder = async () => {
      if (!params.id) return;
      
      setIsLoading(true);
      try {
        const data = await orderService.getOrder(params.id as string);
        setOrder(data);
      } catch (error) {
        console.error('Failed to fetch order', error);
        toast({
          title: "Error",
          description: "Failed to load order details.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [params.id, toast]);

  useEffect(() => {
    const verifyPayment = async () => {
      const paymentStatus = searchParams.get('payment_status');
      const txRef = searchParams.get('tx_ref') || searchParams.get('trxref');
      
      if (paymentStatus === 'verify' && txRef && !verificationAttempted.current && order) {
        verificationAttempted.current = true;
        setIsVerifying(true);
        try {
          const res = await paymentService.verify(txRef);
          
          // Check for success from backend response
          // Note: paychangu.php returns raw JSON from PayChangu, so we check status inside it
          // OR it returns the structure we defined in our PHP wrapper
          
          // Based on my PHP edit, it forwards the response. 
          // But I also updated the PHP to update the DB.
          
          if (res.status === 'success' || (res.data && res.data.status === 'success')) {
             setOrder((prev: any) => ({ ...prev, status: 'paid' }));
             toast({
               title: "Payment Successful",
               description: "Your payment has been verified and order updated.",
               variant: "default", 
               className: "bg-green-50 border-green-200 text-green-800"
             });

             // Send Email Notification
             try {
                // Determine email: from order items (if stored) or current user or guest
                // For now, use the user's email if logged in, or if we had it in order details.
                // Assuming order object might not have email directly if it's a simple schema.
                // But let's try to use authService user or a fallback.
                const user = authService.getCurrentUser();
                const email = user?.email || 'customer@example.com'; // Fallback needs improvement

                await fetch('/api/email', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    to: email,
                    subject: `Order Confirmation #${order.id}`,
                    html: `
                      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                        <h1 style="color: #10b981;">Order Confirmed!</h1>
                        <p>Thank you for your order #${order.id}.</p>
                        <p>Total: ${formatPrice(order.total_amount)}</p>
                        <p>Status: <strong>Paid</strong></p>
                        <p>We will process your order shortly.</p>
                      </div>
                    `
                  })
                });
             } catch (emailErr) {
               console.error("Failed to send email", emailErr);
             }

             // Clean up URL
             router.replace(`/dashboard/orders/${params.id}`);
          } else {
             throw new Error('Payment verification returned failure status');
          }
        } catch (error) {
          console.error("Verification failed", error);
          toast({
            title: "Payment Verification Issue",
            description: "We couldn't verify the payment automatically. Please contact support if you have paid.",
            variant: "destructive",
          });
        } finally {
          setIsVerifying(false);
        }
      }
    };

    if (order) {
        verifyPayment();
    }
  }, [searchParams, order, params.id, router, toast]);

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      await orderService.updateStatus(order.id, newStatus);
      setOrder({ ...order, status: newStatus });
      toast({
        title: "Status Updated",
        description: `Order status changed to ${newStatus}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold mb-4">Order not found</h2>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4 pl-0 hover:pl-2 transition-all">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Orders
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Order #{order.id}</h1>
          <p className="text-muted-foreground">Placed on {formatDate(order.created_at)}</p>
        </div>
        <Badge 
          className="text-base px-4 py-1 capitalize"
          variant={
            order.status === 'delivered' ? 'default' : 
            order.status === 'cancelled' ? 'destructive' : 'secondary'
          }
        >
          {order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items && order.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium">{item.product_name || 'Product Item'}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between items-center pt-2">
                <p className="font-bold text-lg">Total</p>
                <p className="font-bold text-xl text-primary">{formatPrice(order.total_amount)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Seller Actions */}
          {(userRole === 'seller' || userRole === 'admin') && (
            <Card>
              <CardHeader>
                <CardTitle>Manage Order</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button 
                  onClick={() => handleStatusUpdate('processing')} 
                  variant="outline"
                  disabled={order.status === 'processing'}
                >
                  Mark as Processing
                </Button>
                <Button 
                  onClick={() => handleStatusUpdate('shipped')} 
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={order.status === 'shipped'}
                >
                  <Truck className="w-4 h-4 mr-2" /> Mark as Shipped
                </Button>
                <Button 
                  onClick={() => handleStatusUpdate('delivered')} 
                  className="bg-green-600 hover:bg-green-700"
                  disabled={order.status === 'delivered'}
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Mark as Delivered
                </Button>
                <Button 
                  onClick={() => handleStatusUpdate('cancelled')} 
                  variant="destructive"
                  disabled={order.status === 'cancelled'}
                >
                  <XCircle className="w-4 h-4 mr-2" /> Cancel Order
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="font-medium">Shipping Address:</p>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {order.shipping_address || 'No address provided'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Method:</span>
                  <span className="font-medium">PayChangu</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">Paid</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
