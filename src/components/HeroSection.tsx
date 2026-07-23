import React from 'react';
import { motion } from 'motion/react';
import { Coffee, Utensils, Clock, Flame, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onBookTable: () => void;
  onTrackOrder: () => void;
  onOpenAI: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMenu,
  onBookTable,
  onTrackOrder,
  onOpenAI,
}) => {
  return (
    <div className="relative bg-stone-950 text-stone-100 overflow-hidden min-h-[580px] flex flex-col justify-between">
      
      {/* Background Image Overlay with Vignette & Gradients */}
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity">
        <img
          src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1920&q=80"
          alt="Cafe Roost Ambiance"
          className="w-full h-full object-cover scale-105 filter brightness-90 animate-pulse transition-all duration-10000"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-transparent z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/70 to-transparent z-10" />

      {/* Hero Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 flex-1 flex flex-col justify-center">
        
        <div className="max-w-3xl space-y-6">
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>San Francisco's Premier Micro-Roastery & Bistro</span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-stone-100 leading-[1.15]"
          >
            Artisanal Flavors. <br />
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-transparent">
              Handcrafted Hospitality.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-stone-300 max-w-2xl leading-relaxed font-sans"
          >
            Indulge in 18-hour cold brews, truffle butter brioche, and wood-fired small plates. 
            Track your order in real-time from kitchen prep to your table or doorstep.
          </motion.p>

          {/* Call to Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-3 pt-3"
          >
            <button
              onClick={onExploreMenu}
              className="flex items-center space-x-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-xl shadow-xl shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <Utensils className="w-4 h-4" />
              <span>Explore Digital Menu</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={onBookTable}
              className="flex items-center space-x-2 px-5 py-3.5 bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700 font-semibold text-sm rounded-xl backdrop-blur-sm transition-all"
            >
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Book Table</span>
            </button>

            <button
              onClick={onTrackOrder}
              className="flex items-center space-x-2 px-5 py-3.5 bg-stone-900/90 hover:bg-stone-800 text-stone-300 border border-stone-800 font-medium text-sm rounded-xl backdrop-blur-sm transition-all"
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Live Order Tracker</span>
            </button>

            <button
              onClick={onOpenAI}
              className="flex items-center space-x-2 px-4 py-3.5 bg-gradient-to-r from-amber-900/40 to-stone-900 border border-amber-500/40 text-amber-300 hover:text-amber-200 font-medium text-sm rounded-xl backdrop-blur-sm transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
              <span>Ask AI Sommelier</span>
            </button>
          </motion.div>

        </div>

      </div>

      {/* Feature Highlights Bar */}
      <div className="relative z-20 border-t border-stone-800/80 bg-stone-950/80 backdrop-blur-md py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-stone-300 text-xs">
            
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Coffee className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-stone-100">Single-Origin Roasts</p>
                <p className="text-stone-400 text-[11px]">Ethically sourced micro-batches</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-stone-100">Farm-to-Table</p>
                <p className="text-stone-400 text-[11px]">Organic seasonal produce</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-stone-100">Real-Time Sync</p>
                <p className="text-stone-400 text-[11px]">Live kitchen order progress</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-stone-100">San Francisco Bay</p>
                <p className="text-stone-400 text-[11px]">742 Montgomery St, SF</p>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};
