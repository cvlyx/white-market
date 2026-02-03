'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { orderService, paymentService, authService } from '@/services/api';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, formatPrice } from '@/lib/utils';
import { ShoppingBag, Tag, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'buying' | 'selling'>('buying');
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Payment Verification State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [verifiedOrder, setVerifiedOrder] = useState<any>(null);
  const verificationAttempted = useRef(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const data = await orderService.getMyOrders(activeTab === 'buying' ? 'buyer' : 'seller');
        setOrders(data as any[]);
      } catch (error) {
        console.error('Failed to fetch orders', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [activeTab]);

  // Payment Verification Logic
  useEffect(() => {
    const verifyPayment = async () => {
      const pStatus = searchParams.get('payment_status');
      const txRef = searchParams.get('tx_ref') || searchParams.get('trxref');
      const orderId = searchParams.get('order_id');

      if (pStatus === 'verify' && txRef && !verificationAttempted.current) {
        verificationAttempted.current = true;
        setShowPaymentModal(true);
        setPaymentStatus('loading');

        try {
          const res = await paymentService.verify(txRef);
          console.log('Payment verification response:', JSON.stringify(res, null, 2));
          
          if (res.status === 'success' || (res.data && res.data.status === 'success')) {
             setPaymentStatus('success');
             
             // Update local state if order is in list
             if (orderId) {
                setOrders(prev => prev.map(o => o.id == orderId ? { ...o, status: 'paid' } : o));
                // Fetch order details for email/modal
                const orderDetails = await orderService.getOrder(orderId);
                setVerifiedOrder(orderDetails);
             }
          } else {
             throw new Error('Payment verification failed');
          }
        } catch (error) {
          console.error("Verification failed", error);
          setPaymentStatus('error');
        }
      }
    };

    verifyPayment();
  }, [searchParams]);

  const handleCloseModal = () => {
    setShowPaymentModal(false);
    // Remove query params to prevent re-verification on refresh
    router.replace('/dashboard/orders');
  };

  return (
    <div className="space-y-6">
      {/* Payment Status Modal */}
      <Dialog open={showPaymentModal} onOpenChange={handleCloseModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center flex flex-col items-center gap-2">
                {paymentStatus === 'loading' && <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />}
                {paymentStatus === 'success' && <CheckCircle className="w-12 h-12 text-green-500" />}
                {paymentStatus === 'error' && <XCircle className="w-12 h-12 text-red-500" />}
                
                <span>
                    {paymentStatus === 'loading' && 'Verifying Payment...'}
                    {paymentStatus === 'success' && 'Payment Successful!'}
                    {paymentStatus === 'error' && 'Payment Failed'}
                </span>
            </DialogTitle>
            <DialogDescription className="text-center pt-2">
                {paymentStatus === 'loading' && 'Please wait while we confirm your transaction with PayChangu.'}
                {paymentStatus === 'success' && 'Your payment has been confirmed. A receipt has been sent to your email.'}
                {paymentStatus === 'error' && 'We could not verify your payment. Please contact support if you have been charged.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            <Button onClick={handleCloseModal} variant={paymentStatus === 'success' ? 'default' : 'secondary'}>
                {paymentStatus === 'loading' ? 'Please Wait' : 'Close'}
            </Button>
            {paymentStatus === 'success' && verifiedOrder && (
                <Button variant="outline" onClick={() => router.push(`/dashboard/orders/${verifiedOrder.id}`)}>
                    View Order Details
                </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders & Transactions</h1>
          <p className="text-muted-foreground">Manage your purchases and sales.</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-lg self-start">
          <button
            onClick={() => setActiveTab('buying')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'buying' 
                ? 'bg-white text-black shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Buying
          </button>
          <button
            onClick={() => setActiveTab('selling')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${
              activeTab === 'selling' 
                ? 'bg-white text-black shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Tag className="w-4 h-4" />
            Selling
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="bg-gray-50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center mb-4">
              {activeTab === 'buying' ? <ShoppingBag className="h-6 w-6 text-gray-500" /> : <Tag className="h-6 w-6 text-gray-500" />}
            </div>
            <h3 className="font-semibold text-lg mb-1">No {activeTab} orders yet</h3>
            <p className="text-muted-foreground mb-4">
              {activeTab === 'buying' 
                ? "You haven't purchased anything yet." 
                : "You haven't sold anything yet."}
            </p>
            {activeTab === 'buying' && (
              <Button onClick={() => window.location.href = '/marketplace'}>Browse Marketplace</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden hover:border-gray-300 transition-colors">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row">
                  {/* Status Strip */}
                  <div className={`w-full sm:w-2 h-2 sm:h-auto ${
                    order.status === 'delivered' ? 'bg-green-500' :
                    order.status === 'cancelled' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`} />
                  
                  <div className="flex-1 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg">Order #{order.id}</h3>
                      <Badge variant={
                        order.status === 'delivered' ? 'default' : 
                        order.status === 'cancelled' ? 'destructive' : 'secondary'
                      } className="capitalize">
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  
                  <div className="text-right flex flex-col items-end gap-2">
                    <p className="font-bold text-xl">{formatPrice(order.total_amount)}</p>
                    <div className="flex gap-2">
                        {activeTab === 'buying' && order.status === 'delivered' && (
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => window.location.href = `/dashboard/orders/${order.id}/review`}
                          >
                            Review
                          </Button>
                        )}
                        <Button variant="outline" size="sm">View Details</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
