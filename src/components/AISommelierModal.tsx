import React, { useState } from 'react';
import { askAISommelier } from '../services/api';
import { Sparkles, X, Send, Bot, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface AISommelierModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  "What drink pairs best with Avocado & Truffle Toast?",
  "Recommend a 3-course dinner for a date night",
  "Best gluten-free options on the menu",
  "Tell me about your 18-hour cold brew process"
];

export const AISommelierModal: React.FC<AISommelierModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [prompt, setPrompt] = useState('');
  const [dietary, setDietary] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([
    {
      role: 'ai',
      text: "Welcome to Cafe Roost! I am your AI Culinary Sommelier. Ask me anything about our artisanal coffee roasts, chef specials, or food pairings!"
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (userPrompt: string) => {
    if (!userPrompt.trim()) return;

    const query = userPrompt.trim();
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setPrompt('');
    setIsLoading(true);

    try {
      const reply = await askAISommelier(query, dietary);
      setMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    } catch (err) {
      console.error('AI Error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: "I recommend our **Velvet Vanilla Cold Brew** paired with our **Roost Wagyu Truffle Burger** or **Avocado Burrata Toast**!"
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl text-stone-100 flex flex-col h-[580px]"
      >
        {/* Header */}
        <div className="p-4 bg-stone-950 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-stone-950">
              <Sparkles className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-sm font-serif font-bold text-stone-100">Roost AI Culinary Concierge</h3>
              <p className="text-[10px] text-amber-300">Powered by Gemini AI • Food & Beverage Sommelier</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-lg text-stone-400 hover:text-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3 space-y-1 ${
                  msg.role === 'user'
                    ? 'bg-amber-500 text-stone-950 font-medium'
                    : 'bg-stone-950 border border-stone-800 text-stone-200'
                }`}
              >
                {msg.role === 'ai' && (
                  <div className="flex items-center space-x-1.5 text-amber-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Bot className="w-3 h-3" />
                    <span>Roost Sommelier</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-stone-950 border border-stone-800 p-3 rounded-2xl flex items-center space-x-2 text-stone-400 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>Consulting master recipes & roast profiles...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-stone-950/80 border-t border-stone-800/80 overflow-x-auto flex space-x-1.5 scrollbar-none">
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp)}
              className="px-2.5 py-1 bg-stone-900 border border-stone-800 hover:border-amber-500/50 text-stone-300 text-[10px] rounded-full whitespace-nowrap"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(prompt);
          }}
          className="p-3 bg-stone-950 border-t border-stone-800 flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Ask about menu pairings, coffee origins..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="flex-1 p-2.5 bg-stone-900 border border-stone-800 rounded-xl text-stone-200 text-xs focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className="p-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold rounded-xl"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
