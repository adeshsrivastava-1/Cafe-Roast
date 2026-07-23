import React, { useState } from 'react';
import { CartItem, OrderType, Order } from '../types';
import { createOrder } from '../services/api';
import confetti from 'canvas-confetti';
import { ShieldCheck, CreditCard, Smartphone, DollarSign, X, CheckCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  orderType: OrderType;
  tipPercent: number;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  orderType,
  tipPercent,
  onOrderSuccess,
}) => {
  const [customerName, setCustomerName] = useState('Alexis Rivera');
  const [customerEmail, setCustomerEmail] = useState('alexis.r@example.com');
  const [customerPhone, setCustomerPhone] = useState('+1 (555) 432-8901');
  const [tableNumber, setTableNumber] = useState('Table 8');
  const [deliveryAddress, setDeliveryAddress] = useState('450 Sutter St, Suite 1200, San Francisco, CA');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'cash'>('card');
  const [specialNotes, setSpecialNotes] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = subtotal * 0.085;
  const deliveryFee = orderType === 'delivery' ? 3.99 : 0;
  const tip = (subtotal * tipPercent) / 100;
  const total = subtotal + tax + deliveryFee + tip;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone) {
      setErrorMsg('Please fill in all contact details.');
      return;
    }

    if (orderType === 'dine_in' && !tableNumber) {
      setErrorMsg('Please enter your table number.');
      return;
    }

    if (orderType === 'delivery' && !deliveryAddress) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const orderPayload: Partial<Order> = {
        customerName,
        customerEmail,
        customerPhone,
        items: cartItems,
        subtotal,
        tax,
        tip,
        deliveryFee,
        total,
        orderType,
        tableNumber: orderType === 'dine_in' ? tableNumber : undefined,
        deliveryAddress: orderType === 'delivery' ? deliveryAddress : undefined,
        paymentMethod,
        specialNotes,
        estimatedTimeMinutes: orderType === 'delivery' ? 35 : 15,
      };

      const newOrder = await createOrder(orderPayload);

      // Trigger Confetti Celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setIsSubmitting(false);
      onOrderSuccess(newOrder);
    } catch (err) {
      console.error('Checkout error:', err);
      setIsSubmitting(false);
      setErrorMsg('Failed to process payment. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl text-stone-100 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-serif font-bold text-stone-100">Secure Checkout</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-stone-400 hover:text-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">Guest Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-stone-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-stone-400 mb-1">Email (For receipt & live updates)</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Location / Table */}
          <div className="space-y-3 pt-2">
            <h4 className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">
              {orderType === 'dine_in' ? 'Table Service' : orderType === 'delivery' ? 'Delivery Address' : 'Pickup Confirmation'}
            </h4>

            {orderType === 'dine_in' && (
              <div>
                <label className="block text-stone-400 mb-1">Table Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Table 12 or Patio 4"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            {orderType === 'delivery' && (
              <div>
                <label className="block text-stone-400 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="Full street address & apartment/suite"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            {orderType === 'pickup' && (
              <div className="p-3 bg-stone-950 border border-stone-800 rounded-xl text-stone-300">
                <p className="font-semibold text-amber-300">Cafe Roost Counter Pickup</p>
                <p className="text-stone-400 text-[11px] mt-0.5">742 Montgomery St, San Francisco • Ready in ~15 minutes</p>
              </div>
            )}
          </div>

          {/* Simulated Payment Gateway */}
          <div className="space-y-3 pt-2">
            <h4 className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">Payment Method</h4>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-stone-950 border-stone-800 text-stone-400'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Credit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('apple_pay')}
                className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
                  paymentMethod === 'apple_pay'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-stone-950 border-stone-800 text-stone-400'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Apple Pay</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
                  paymentMethod === 'cash'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-stone-950 border-stone-800 text-stone-400'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>Pay at Table</span>
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="p-3 bg-stone-950 border border-stone-800 rounded-xl space-y-2">
                <input
                  type="text"
                  placeholder="Card Number (e.g. 4242 •••• •••• 4242)"
                  defaultValue="4242 8888 9999 4242"
                  className="w-full p-2 bg-stone-900 border border-stone-800 rounded-lg text-stone-200 text-xs font-mono"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="MM/YY"
                    defaultValue="12/28"
                    className="p-2 bg-stone-900 border border-stone-800 rounded-lg text-stone-200 text-xs font-mono"
                  />
                  <input
                    type="text"
                    placeholder="CVC"
                    defaultValue="888"
                    className="p-2 bg-stone-900 border border-stone-800 rounded-lg text-stone-200 text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-stone-400 mb-1">Kitchen Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Allergy details, gate code..."
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm rounded-xl shadow-xl shadow-amber-500/20 flex items-center justify-center space-x-2 transition-all mt-4"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Securing Payment & Placing Order...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Pay & Submit Order (${total.toFixed(2)})</span>
              </>
            )}
          </button>
        </form>

      </motion.div>
    </div>
  );
};
