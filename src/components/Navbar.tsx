import React from 'react';
import { ShoppingBag, UtensilsCrossed, Calendar, Sparkles, LayoutDashboard, Compass, Coffee } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  activeView: 'storefront' | 'customer' | 'admin';
  setActiveView: (view: 'storefront' | 'customer' | 'admin') => void;
  cartCount: number;
  cartTotal: number;
  setIsCartOpen: (open: boolean) => void;
  setIsReservationOpen: (open: boolean) => void;
  setIsAIOpen: (open: boolean) => void;
  activeOrdersCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  cartCount,
  cartTotal,
  setIsCartOpen,
  setIsReservationOpen,
  setIsAIOpen,
  activeOrdersCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-stone-900/95 backdrop-blur-md border-b border-amber-900/30 text-stone-100 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveView('storefront')}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-stone-950 font-black shadow-lg shadow-amber-500/20">
              <Coffee className="w-6 h-6 text-stone-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-stone-100 font-serif">CAFE ROOST</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full">
                  Artisanal
                </span>
              </div>
              <p className="text-xs text-amber-200/70 hidden sm:block">San Francisco • All-Day Roastery & Bistro</p>
            </div>
          </div>

          {/* Navigation View Switcher */}
          <nav className="hidden md:flex items-center p-1.5 bg-stone-950/70 border border-stone-800 rounded-2xl">
            <button
              onClick={() => setActiveView('storefront')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                activeView === 'storefront'
                  ? 'bg-amber-500 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Menu & Cafe</span>
            </button>

            <button
              onClick={() => setActiveView('customer')}
              className={`relative flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                activeView === 'customer'
                  ? 'bg-amber-500 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>My Orders</span>
              {activeOrdersCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-1 -right-1" />
              )}
            </button>

            <button
              onClick={() => setActiveView('admin')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                activeView === 'admin'
                  ? 'bg-amber-500 text-stone-950 font-semibold shadow-md'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Owner Portal</span>
              {activeOrdersCount > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-600 text-stone-950 text-[10px] font-bold rounded-full ml-1">
                  {activeOrdersCount}
                </span>
              )}
            </button>
          </nav>

          {/* Action Tools */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* AI Sommelier Button */}
            <button
              onClick={() => setIsAIOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-2 text-xs font-medium bg-gradient-to-r from-amber-500/10 via-amber-400/15 to-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl hover:border-amber-400 hover:bg-amber-500/20 transition-all shadow-sm"
              title="Roost AI Culinary Concierge"
            >
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="hidden lg:inline">AI Concierge</span>
            </button>

            {/* Book Table Button */}
            <button
              onClick={() => setIsReservationOpen(true)}
              className="hidden sm:flex items-center space-x-1.5 px-3.5 py-2 text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl transition-all"
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Reserve Table</span>
            </button>

            {/* Cart Drawer Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-600/20 hover:from-amber-400 hover:to-amber-500 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="px-2 py-0.5 bg-stone-950 text-amber-400 text-[11px] font-black rounded-full ml-1">
                  {cartCount}
                </span>
              )}
              {cartTotal > 0 && (
                <span className="hidden sm:inline border-l border-stone-950/30 pl-2 ml-1 text-[11px]">
                  ${cartTotal.toFixed(2)}
                </span>
              )}
            </motion.button>

          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-stone-800 text-xs">
          <button
            onClick={() => setActiveView('storefront')}
            className={`flex items-center space-x-1 py-1 px-3 rounded-lg ${
              activeView === 'storefront' ? 'bg-amber-500 text-stone-950 font-semibold' : 'text-stone-400'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Menu</span>
          </button>
          <button
            onClick={() => setActiveView('customer')}
            className={`flex items-center space-x-1 py-1 px-3 rounded-lg ${
              activeView === 'customer' ? 'bg-amber-500 text-stone-950 font-semibold' : 'text-stone-400'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Orders</span>
          </button>
          <button
            onClick={() => setActiveView('admin')}
            className={`flex items-center space-x-1 py-1 px-3 rounded-lg ${
              activeView === 'admin' ? 'bg-amber-500 text-stone-950 font-semibold' : 'text-stone-400'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Owner</span>
          </button>
        </div>

      </div>
    </header>
  );
};
