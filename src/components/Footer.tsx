import React from 'react';
import { Coffee, MapPin, Phone, Mail, Clock, Instagram, Facebook, Twitter } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-950 border-t border-stone-800 text-stone-400 py-12 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Info */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-stone-950 font-bold">
              <Coffee className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="text-base font-serif font-bold text-stone-100">CAFE ROOST</span>
          </div>
          <p className="text-stone-400 leading-relaxed text-[11px]">
            Handcrafted micro-roast coffee, farm-to-table brunch, and evening artisanal tapas in the heart of San Francisco.
          </p>
          <div className="flex space-x-3 pt-1 text-stone-300">
            <a href="#" className="hover:text-amber-400"><Instagram className="w-4 h-4" /></a>
            <a href="#" className="hover:text-amber-400"><Facebook className="w-4 h-4" /></a>
            <a href="#" className="hover:text-amber-400"><Twitter className="w-4 h-4" /></a>
          </div>
        </div>

        {/* Operating Hours */}
        <div className="space-y-3">
          <h4 className="text-stone-200 font-bold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Hours of Hospitality</span>
          </h4>
          <ul className="space-y-1.5 text-[11px]">
            <li className="flex justify-between">
              <span>Mon – Thu:</span>
              <span className="text-stone-200">7:00 AM – 9:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Fri – Sat:</span>
              <span className="text-stone-200">7:00 AM – 10:30 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Sunday:</span>
              <span className="text-stone-200">8:00 AM – 8:00 PM</span>
            </li>
          </ul>
        </div>

        {/* Location & Contact */}
        <div className="space-y-3">
          <h4 className="text-stone-200 font-bold uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400" />
            <span>Visit Us</span>
          </h4>
          <div className="space-y-1.5 text-[11px] text-stone-400">
            <p>742 Montgomery Street</p>
            <p>San Francisco, CA 94111</p>
            <p className="pt-1 flex items-center space-x-1 text-stone-300">
              <Phone className="w-3 h-3 text-amber-400" />
              <span>(415) 890-ROOST</span>
            </p>
            <p className="flex items-center space-x-1 text-stone-300">
              <Mail className="w-3 h-3 text-amber-400" />
              <span>hello@caferoost.com</span>
            </p>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="space-y-3">
          <h4 className="text-stone-200 font-bold uppercase tracking-wider text-[11px]">Roost Club Newsletter</h4>
          <p className="text-[11px] text-stone-400">Subscribe for seasonal roast releases, chef tasting event invites & exclusive rewards.</p>
          <div className="flex space-x-2">
            <input
              type="email"
              placeholder="Your email address"
              className="w-full p-2 bg-stone-900 border border-stone-800 rounded-lg text-stone-200 text-xs focus:outline-none focus:border-amber-500"
            />
            <button className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg text-xs">
              Join
            </button>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-stone-900 text-center text-stone-600 text-[10px]">
        © 2026 Cafe Roost Restaurant & Micro-Roastery • All Rights Reserved. Real-time Order Engine.
      </div>
    </footer>
  );
};
