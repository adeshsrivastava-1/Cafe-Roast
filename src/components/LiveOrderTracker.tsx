import React, { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { Clock, CheckCircle2, Flame, MapPin, Repeat, ShoppingBag, User, ShieldCheck, Sparkles, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveOrderTrackerProps {
  orders: Order[];
  onReorder: (order: Order) => void;
}

const STATUS_STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: 'placed', label: 'Order Placed', desc: 'Received by Kitchen' },
  { key: 'confirmed', label: 'Accepted', desc: 'Confirmed by Chef' },
  { key: 'preparing', label: 'Preparing', desc: 'Cooking & Handcrafting' },
  { key: 'ready', label: 'Ready', desc: 'Packaged / Plated' },
  { key: 'delivered', label: 'Completed', desc: 'Delivered / Enjoy!' },
];

function getStatusIndex(status: OrderStatus): number {
  switch (status) {
    case 'placed': return 0;
    case 'confirmed': return 1;
    case 'preparing': return 2;
    case 'ready': return 3;
    case 'delivered': return 4;
    case 'cancelled': return -1;
    default: return 0;
  }
}

export const LiveOrderTracker: React.FC<LiveOrderTrackerProps> = ({
  orders,
  onReorder,
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'profile'>('active');

  const activeOrders = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
  const pastOrders = orders.filter((o) => o.status === 'delivered' || o.status === 'cancelled');

  return (
    <div className="py-10 bg-stone-900 text-stone-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Customer Portal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-6">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Customer Portal & Live Tracking</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-stone-100">My Roost Dashboard</h2>
            <p className="text-stone-400 text-xs mt-1">Track your active meal in real-time or easily reorder past favorites.</p>
          </div>

          {/* Sub Navigation */}
          <div className="flex items-center space-x-1 bg-stone-950 p-1.5 rounded-xl border border-stone-800 text-xs font-medium">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
                activeTab === 'active'
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Active Meal ({activeOrders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
                activeTab === 'history'
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Past Orders ({pastOrders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center space-x-2 ${
                activeTab === 'profile'
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile & Rewards</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Active Orders Live Tracker */}
        {activeTab === 'active' && (
          <div className="space-y-6">
            {activeOrders.length === 0 ? (
              <div className="text-center py-16 bg-stone-950 border border-stone-800 rounded-2xl space-y-3">
                <ShoppingBag className="w-12 h-12 text-stone-600 mx-auto" />
                <h3 className="text-stone-200 font-bold text-base">No Active Orders</h3>
                <p className="text-stone-400 text-xs max-w-sm mx-auto">
                  You don't have any meals cooking in the kitchen right now. Head over to our digital menu to place an order!
                </p>
              </div>
            ) : (
              activeOrders.map((order) => {
                const currentIndex = getStatusIndex(order.status);
                return (
                  <div
                    key={order.id}
                    className="bg-stone-950 border border-stone-800/90 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-6"
                  >
                    {/* Header Bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-800">
                      <div>
                        <div className="flex items-center space-x-3">
                          <span className="text-xl font-mono font-bold text-amber-400">{order.id}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold text-xs border border-amber-500/30 uppercase tracking-wider">
                            {order.orderType === 'dine_in' ? `Table Order (${order.tableNumber})` : order.orderType}
                          </span>
                        </div>
                        <p className="text-stone-400 text-xs mt-1">
                          Placed at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>

                      <div className="flex items-center space-x-3 bg-stone-900 border border-stone-800 px-4 py-2 rounded-xl">
                        <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Estimated Wait</span>
                          <span className="text-sm font-bold font-mono text-stone-100">
                            ~{order.estimatedTimeMinutes} Minutes
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Tracker Steps Bar */}
                    <div className="py-4">
                      <div className="relative">
                        {/* Connecting Line */}
                        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-stone-800 z-0" />
                        <div
                          className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-gradient-to-r from-amber-500 to-amber-400 z-0 transition-all duration-700"
                          style={{
                            width: `${(currentIndex / (STATUS_STEPS.length - 1)) * 100}%`,
                          }}
                        />

                        {/* Step Dots */}
                        <div className="relative z-10 flex justify-between">
                          {STATUS_STEPS.map((step, idx) => {
                            const isCompleted = idx <= currentIndex;
                            const isCurrent = idx === currentIndex;

                            return (
                              <div key={step.key} className="flex flex-col items-center">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-500 ${
                                    isCompleted
                                      ? isCurrent
                                        ? 'bg-amber-500 text-stone-950 ring-4 ring-amber-500/30 scale-110 shadow-lg shadow-amber-500/30'
                                        : 'bg-amber-600 text-stone-950'
                                      : 'bg-stone-900 text-stone-500 border border-stone-800'
                                  }`}
                                >
                                  {isCompleted ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : idx + 1}
                                </div>

                                <div className="text-center mt-2 hidden sm:block">
                                  <p className={`text-xs font-bold ${isCompleted ? 'text-stone-100' : 'text-stone-500'}`}>
                                    {step.label}
                                  </p>
                                  <p className="text-[10px] text-stone-400">{step.desc}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Live Status Map Graphic & Timeline Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                      
                      {/* Live Map / Kitchen Status Animation Box */}
                      <div className="lg:col-span-1 bg-stone-900 border border-stone-800 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden min-h-[180px]">
                        <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
                          <span className="flex items-center space-x-1.5 text-amber-400">
                            <Navigation className="w-4 h-4 animate-bounce" />
                            <span>Live Kitchen Radar</span>
                          </span>
                          <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-mono rounded-full">
                            Synced via SSE
                          </span>
                        </div>

                        {/* Radar Graphic */}
                        <div className="my-4 text-center space-y-2">
                          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 mx-auto flex items-center justify-center relative">
                            <Flame className="w-8 h-8 text-amber-400 animate-pulse" />
                            <div className="absolute inset-0 rounded-full border border-amber-500/40 animate-ping opacity-75" />
                          </div>
                          <p className="text-xs font-bold text-stone-200">
                            {order.timeline[order.timeline.length - 1]?.note || 'Processing meal'}
                          </p>
                          <p className="text-[11px] text-stone-400">
                            {order.orderType === 'delivery'
                              ? `Delivery to ${order.deliveryAddress}`
                              : `Table ${order.tableNumber || 'Counter Service'}`}
                          </p>
                        </div>

                        <div className="text-[10px] text-stone-500 font-mono text-center">
                          Last Updated: {new Date(order.updatedAt).toLocaleTimeString()}
                        </div>
                      </div>

                      {/* Items & Timeline Logs */}
                      <div className="lg:col-span-2 space-y-4">
                        
                        {/* Items list */}
                        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">Order Summary</h4>
                          <div className="divide-y divide-stone-800/60 text-xs">
                            {order.items.map((item) => (
                              <div key={item.cartItemId} className="py-2 flex justify-between items-center">
                                <div>
                                  <span className="font-semibold text-stone-200">{item.quantity}x {item.menuItem.name}</span>
                                  {item.selectedOptions.length > 0 && (
                                    <span className="block text-[10px] text-stone-400">
                                      {item.selectedOptions.map((o) => o.choiceLabel).join(', ')}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-amber-400 font-bold">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 border-t border-stone-800 flex justify-between font-bold text-xs text-stone-100">
                            <span>Total Amount</span>
                            <span className="font-mono text-amber-400 text-sm">${order.total.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Live Log Feeds */}
                        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">Status Activity Log</h4>
                          <div className="space-y-2 text-xs">
                            {order.timeline.map((entry, i) => (
                              <div key={i} className="flex items-start space-x-2 text-stone-300">
                                <span className="text-[10px] font-mono text-amber-400/80 pt-0.5">
                                  {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span>•</span>
                                <span className="flex-1 text-stone-300">{entry.note}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>

                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Past Orders & 1-Click Reorder */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {pastOrders.length === 0 ? (
              <div className="text-center py-12 bg-stone-950 border border-stone-800 rounded-2xl">
                <Clock className="w-10 h-10 text-stone-600 mx-auto mb-2" />
                <p className="text-stone-300 font-medium text-xs">No completed past orders yet.</p>
              </div>
            ) : (
              pastOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-stone-950 border border-stone-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono font-bold text-amber-400 text-sm">{order.id}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-800 text-stone-300">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold uppercase">
                        {order.status}
                      </span>
                    </div>

                    <p className="text-xs text-stone-300 font-medium">
                      {order.items.map((i) => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                    </p>

                    <p className="text-[11px] text-stone-400">
                      Total: <span className="font-mono text-amber-400 font-bold">${order.total.toFixed(2)}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => onReorder(order)}
                    className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    <Repeat className="w-4 h-4" />
                    <span>Reorder All Items</span>
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Customer Profile & Loyalty */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Loyalty & Rewards Card */}
            <div className="bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950/40 border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Roost Rewards Tier</span>
                <span className="px-2.5 py-1 bg-amber-500 text-stone-950 font-black text-[10px] rounded-full uppercase">
                  Gold Member
                </span>
              </div>

              <div>
                <span className="text-3xl font-mono font-bold text-stone-100">420 Points</span>
                <p className="text-xs text-stone-400 mt-1">You are 80 points away from a complimentary Velvet Vanilla Cold Brew!</p>
              </div>

              <div className="w-full bg-stone-950 rounded-full h-2 overflow-hidden border border-stone-800">
                <div className="bg-gradient-to-r from-amber-500 to-amber-400 h-full w-[84%]" />
              </div>
            </div>

            {/* Saved Delivery Addresses */}
            <div className="bg-stone-950 border border-stone-800 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-bold text-stone-100 flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Saved Delivery Locations</span>
              </h3>

              <div className="p-3 bg-stone-900 border border-stone-800 rounded-xl text-xs space-y-1">
                <p className="font-bold text-stone-200">Home • Primary</p>
                <p className="text-stone-400 text-[11px]">450 Sutter St, Suite 1200, San Francisco, CA 94108</p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
