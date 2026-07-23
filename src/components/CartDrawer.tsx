import React, { useState } from 'react';
import { CartItem, OrderType } from '../types';
import { X, Trash2, ShoppingBag, ArrowRight, Utensils, Bike, Coffee, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQuantity: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: (orderType: OrderType, tipPercent: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [tipPercent, setTipPercent] = useState<number>(18);

  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = subtotal * 0.085; // 8.5% SF tax
  const deliveryFee = orderType === 'delivery' ? 3.99 : 0;
  const tipAmount = (subtotal * tipPercent) / 100;
  const grandTotal = subtotal + tax + deliveryFee + tipAmount;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-screen max-w-md bg-stone-900 text-stone-100 border-l border-stone-800 shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="p-5 border-b border-stone-800 flex items-center justify-between bg-stone-950">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-serif font-bold text-stone-100">Your Order</h2>
              <span className="px-2 py-0.5 bg-stone-800 text-amber-300 font-mono text-xs rounded-full">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            
            {/* Order Type Toggle */}
            <div className="bg-stone-950 p-1.5 rounded-xl border border-stone-800 grid grid-cols-3 gap-1 text-xs">
              <button
                type="button"
                onClick={() => setOrderType('dine_in')}
                className={`py-2 rounded-lg font-medium flex items-center justify-center space-x-1 transition-all ${
                  orderType === 'dine_in'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Dine-In</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('pickup')}
                className={`py-2 rounded-lg font-medium flex items-center justify-center space-x-1 transition-all ${
                  orderType === 'pickup'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>Pickup</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`py-2 rounded-lg font-medium flex items-center justify-center space-x-1 transition-all ${
                  orderType === 'delivery'
                    ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Delivery</span>
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <ShoppingBag className="w-12 h-12 text-stone-600 mx-auto stroke-1" />
                <p className="text-stone-300 font-medium text-sm">Your cart is currently empty.</p>
                <p className="text-stone-500 text-xs">Add delicious coffee or artisanal dishes from the menu to begin!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="bg-stone-950 border border-stone-800 rounded-xl p-3 flex gap-3 items-center"
                  >
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-16 h-16 rounded-lg object-cover bg-stone-900"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h4 className="text-xs font-bold text-stone-100 truncate">{item.menuItem.name}</h4>
                        <button
                          onClick={() => onRemoveItem(item.cartItemId)}
                          className="text-stone-500 hover:text-red-400 p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.selectedOptions.length > 0 && (
                        <p className="text-[10px] text-amber-400/90 truncate">
                          {item.selectedOptions.map((o) => `${o.groupName}: ${o.choiceLabel}`).join(', ')}
                        </p>
                      )}

                      {item.specialInstructions && (
                        <p className="text-[10px] text-stone-400 italic truncate">
                          "{item.specialInstructions}"
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs font-mono font-bold text-amber-400">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>

                        <div className="flex items-center space-x-2 bg-stone-900 border border-stone-800 rounded-lg px-2 py-0.5 text-xs">
                          <button
                            onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
                            className="text-stone-400 hover:text-stone-100 font-bold px-1"
                          >
                            -
                          </button>
                          <span className="font-mono text-stone-200">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
                            className="text-stone-400 hover:text-stone-100 font-bold px-1"
                          >
                            +
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tip Selection */}
            {cartItems.length > 0 && (
              <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-2 text-xs">
                <span className="text-stone-300 font-medium block">Add Gratuity for Culinary Team</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[10, 15, 18, 20].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => setTipPercent(pct)}
                      className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition-all ${
                        tipPercent === pct
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Footer Pricing Summary */}
          {cartItems.length > 0 && (
            <div className="p-5 border-t border-stone-800 bg-stone-950 space-y-3">
              <div className="space-y-1.5 text-xs text-stone-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-stone-200">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8.5%)</span>
                  <span className="font-mono text-stone-200">${tax.toFixed(2)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-mono text-stone-200">${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Staff Tip ({tipPercent}%)</span>
                  <span className="font-mono text-stone-200">${tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-800 text-sm font-bold text-stone-100">
                  <span>Grand Total</span>
                  <span className="font-mono text-amber-400 text-base">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => onProceedToCheckout(orderType, tipPercent)}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-2 transition-all transform hover:-translate-y-0.5"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
};
