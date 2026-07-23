import React, { useState } from 'react';
import { createReservation } from '../services/api';
import { Calendar, Users, Clock, X, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TableReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const TableReservationModal: React.FC<TableReservationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [customerName, setCustomerName] = useState('Jordan Taylor');
  const [email, setEmail] = useState('jordan.t@example.com');
  const [phone, setPhone] = useState('+1 (555) 321-7654');
  const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState('2026-07-24');
  const [time, setTime] = useState('19:00');
  const [specialRequests, setSpecialRequests] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createReservation({
        customerName,
        email,
        phone,
        partySize,
        date,
        time,
        specialRequests,
      });

      setIsSubmitting(false);
      setIsConfirmed(true);
      onSuccess();
    } catch (err) {
      console.error('Reservation error:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-stone-900 border border-stone-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl text-stone-100 p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-serif font-bold text-stone-100">Reserve a Table at Cafe Roost</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-stone-400 hover:text-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isConfirmed ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-serif font-bold text-stone-100">Reservation Confirmed!</h4>
            <p className="text-xs text-stone-300">
              We look forward to hosting you for <span className="text-amber-400 font-bold">{partySize} Guests</span> on{' '}
              <span className="text-amber-400 font-bold">{date} at {time}</span>.
            </p>
            <button
              onClick={() => {
                setIsConfirmed(false);
                onClose();
              }}
              className="w-full py-2.5 bg-amber-500 text-stone-950 font-bold text-xs rounded-xl"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-stone-400 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Time Slot</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                >
                  <option value="17:00">5:00 PM</option>
                  <option value="18:00">6:00 PM</option>
                  <option value="19:00">7:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-stone-400 mb-1">Party Size</label>
              <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                {[1, 2, 3, 4, 6, 8, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPartySize(num)}
                    className={`px-3 py-2 rounded-xl font-bold border transition-all ${
                      partySize === num
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'border-stone-800 text-stone-400'
                    }`}
                  >
                    {num} Guests
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-stone-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-400 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Special Requests (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Window table preference, birthday celebration, dietary needs..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Reservation...</span>
                </>
              ) : (
                <span>Confirm Table Reservation</span>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
