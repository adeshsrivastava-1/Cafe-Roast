import React, { useState, useMemo } from 'react';
import { MenuItem, Category, DietaryTag, SelectedOption, CartItem } from '../types';
import { Search, Sparkles, Clock, Star, Plus, Check, SlidersHorizontal, Info, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MenuSectionProps {
  menuItems: MenuItem[];
  onAddToCart: (cartItem: CartItem) => void;
  isLoading: boolean;
}

const CATEGORIES: Category[] = [
  'All',
  'Artisanal Coffee & Tea',
  'Brunch & All Day',
  'Mains & Plates',
  'Small Plates & Tapas',
  'Desserts',
  'Cocktails & Beverages'
];

const DIETARY_FILTERS: DietaryTag[] = [
  'Chef Special',
  'Vegan',
  'Vegetarian',
  'Gluten-Free',
  'Organic'
];

export const MenuSection: React.FC<MenuSectionProps> = ({
  menuItems,
  onAddToCart,
  isLoading,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [selectedDietary, setSelectedDietary] = useState<DietaryTag | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Customization Modal State
  const [activeCustomizeItem, setActiveCustomizeItem] = useState<MenuItem | null>(null);
  const [selectedOptionMap, setSelectedOptionMap] = useState<Record<string, SelectedOption>>({});
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [itemQuantity, setItemQuantity] = useState(1);
  const [addedItemNotice, setAddedItemNotice] = useState<string | null>(null);

  // Filter menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchDiet = selectedDietary === 'All' 
        ? true 
        : selectedDietary === 'Chef Special'
          ? item.isChefSpecial
          : item.dietaryTags.includes(selectedDietary);
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchDiet && matchSearch;
    });
  }, [menuItems, selectedCategory, selectedDietary, searchQuery]);

  // Open customize modal or directly add
  const handleItemClick = (item: MenuItem) => {
    if (!item.isAvailable) return;

    if (item.options && item.options.length > 0) {
      // Set defaults for option groups
      const initialMap: Record<string, SelectedOption> = {};
      item.options.forEach((group) => {
        if (group.choices.length > 0) {
          initialMap[group.name] = {
            groupName: group.name,
            choiceLabel: group.choices[0].label,
            extraPrice: group.choices[0].extraPrice,
          };
        }
      });
      setSelectedOptionMap(initialMap);
      setSpecialInstructions('');
      setItemQuantity(1);
      setActiveCustomizeItem(item);
    } else {
      // Direct add
      const cartItem: CartItem = {
        cartItemId: `${item.id}_${Date.now()}`,
        menuItem: item,
        quantity: 1,
        selectedOptions: [],
        unitPrice: item.price,
      };
      onAddToCart(cartItem);
      triggerNotice(item.name);
    }
  };

  const handleConfirmCustomization = () => {
    if (!activeCustomizeItem) return;

    const optionsList = Object.values(selectedOptionMap) as SelectedOption[];
    const extraTotal = optionsList.reduce((sum, opt) => sum + opt.extraPrice, 0);
    const unitPrice = activeCustomizeItem.price + extraTotal;

    const cartItem: CartItem = {
      cartItemId: `${activeCustomizeItem.id}_${Date.now()}`,
      menuItem: activeCustomizeItem,
      quantity: itemQuantity,
      selectedOptions: optionsList,
      specialInstructions: specialInstructions.trim() || undefined,
      unitPrice,
    };

    onAddToCart(cartItem);
    triggerNotice(activeCustomizeItem.name);
    setActiveCustomizeItem(null);
  };

  const triggerNotice = (name: string) => {
    setAddedItemNotice(name);
    setTimeout(() => setAddedItemNotice(null), 3000);
  };

  return (
    <section id="menu-section" className="py-12 bg-stone-900 text-stone-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-800 pb-6">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Crafted Fresh Daily</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-100">
              The Digital Menu
            </h2>
            <p className="text-stone-400 text-sm mt-1">
              Select items to add to your order. Custom coffee roasts, brunch favorites & dinner small plates.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes, coffee..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 text-xs focus:outline-none focus:border-amber-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-500 hover:text-stone-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                  : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-700 hover:text-stone-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Dietary Filters & Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 overflow-x-auto">
            <span className="text-stone-400 flex items-center space-x-1 pr-1 font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Dietary:</span>
            </span>
            <button
              onClick={() => setSelectedDietary('All')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedDietary === 'All'
                  ? 'bg-stone-800 text-amber-300 font-semibold'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              All
            </button>
            {DIETARY_FILTERS.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedDietary(tag)}
                className={`px-3 py-1 rounded-lg border transition-all ${
                  selectedDietary === tag
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-semibold'
                    : 'border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="text-stone-400 text-xs font-mono">
            Showing <span className="text-amber-400 font-bold">{filteredItems.length}</span> items
          </div>
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-stone-950 border border-stone-800 rounded-2xl h-80 animate-pulse p-4 flex flex-col justify-between">
                <div className="bg-stone-800 h-40 rounded-xl w-full" />
                <div className="space-y-2 pt-3">
                  <div className="bg-stone-800 h-5 rounded w-3/4" />
                  <div className="bg-stone-800 h-4 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-stone-950/50 border border-stone-800/80 rounded-2xl">
            <Info className="w-8 h-8 text-amber-500 mx-auto mb-2 opacity-80" />
            <p className="text-stone-300 font-medium">No dishes found matching your criteria.</p>
            <p className="text-stone-500 text-xs mt-1">Try resetting search query or dietary filters.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSelectedDietary('All'); setSearchQuery(''); }}
              className="mt-4 px-4 py-2 bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`group relative bg-stone-950 border rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                  !item.isAvailable
                    ? 'opacity-60 border-stone-800/60'
                    : 'border-stone-800/80 hover:border-amber-500/50 hover:shadow-xl hover:shadow-amber-500/5'
                }`}
              >
                {/* Image & Tags */}
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-stone-900">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent opacity-80" />

                    {/* Price Badge */}
                    <div className="absolute top-3 right-3 bg-stone-950/90 backdrop-blur-md px-3 py-1 rounded-xl text-amber-400 font-bold font-mono text-sm border border-stone-800 shadow-md">
                      ${item.price.toFixed(2)}
                    </div>

                    {/* Prep Time & Rating */}
                    <div className="absolute bottom-3 left-3 flex items-center space-x-2">
                      <span className="flex items-center space-x-1 bg-stone-950/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] text-stone-300 font-medium border border-stone-800">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span>{item.prepTimeMinutes}m prep</span>
                      </span>
                      <span className="flex items-center space-x-1 bg-amber-500/20 backdrop-blur-md px-2 py-0.5 rounded-lg text-[10px] text-amber-300 font-bold border border-amber-500/30">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{item.rating}</span>
                      </span>
                    </div>

                    {/* Chef Special Badge */}
                    {item.isChefSpecial && (
                      <div className="absolute top-3 left-3 bg-gradient-to-r from-amber-600 to-amber-500 text-stone-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg flex items-center space-x-1 shadow-md">
                        <Flame className="w-3 h-3 fill-stone-950" />
                        <span>Chef Special</span>
                      </div>
                    )}

                    {!item.isAvailable && (
                      <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center">
                        <span className="px-3 py-1.5 bg-red-950/80 text-red-400 border border-red-800 text-xs font-bold rounded-lg uppercase tracking-wider">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="text-lg font-serif font-bold text-stone-100 group-hover:text-amber-300 transition-colors">
                        {item.name}
                      </h3>
                    </div>

                    <p className="text-stone-400 text-xs line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    {/* Dietary Tags */}
                    {item.dietaryTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.dietaryTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-stone-900 border border-stone-800 text-stone-400 text-[10px] rounded-md font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action Button */}
                <div className="p-5 pt-0">
                  <button
                    disabled={!item.isAvailable}
                    onClick={() => handleItemClick(item)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                      !item.isAvailable
                        ? 'bg-stone-900 text-stone-600 cursor-not-allowed'
                        : item.options && item.options.length > 0
                          ? 'bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/10'
                    }`}
                  >
                    {item.options && item.options.length > 0 ? (
                      <>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Customize & Add</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Order</span>
                      </>
                    )}
                  </button>
                </div>

              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* Item Added Toast Notice */}
      <AnimatePresence>
        {addedItemNotice && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-amber-500 text-stone-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-xs"
          >
            <Check className="w-4 h-4 text-stone-950 stroke-[3]" />
            <span>Added "{addedItemNotice}" to cart!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Customize Options Modal */}
      <AnimatePresence>
        {activeCustomizeItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl text-stone-100 max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="relative h-40 bg-stone-950">
                <img
                  src={activeCustomizeItem.image}
                  alt={activeCustomizeItem.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent" />
                <button
                  onClick={() => setActiveCustomizeItem(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-stone-950/80 text-stone-300 flex items-center justify-center hover:bg-stone-800"
                >
                  ✕
                </button>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-xl font-serif font-bold text-stone-100">{activeCustomizeItem.name}</h3>
                  <p className="text-amber-400 font-mono text-sm font-bold">${activeCustomizeItem.price.toFixed(2)}</p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5 overflow-y-auto flex-1">
                <p className="text-stone-300 text-xs leading-relaxed">{activeCustomizeItem.description}</p>

                {/* Option Groups */}
                {activeCustomizeItem.options?.map((group) => (
                  <div key={group.name} className="space-y-2">
                    <label className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
                      {group.name} {group.required && <span className="text-red-400">*</span>}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.choices.map((choice) => {
                        const isSelected = selectedOptionMap[group.name]?.choiceLabel === choice.label;
                        return (
                          <button
                            key={choice.label}
                            type="button"
                            onClick={() => {
                              setSelectedOptionMap((prev) => ({
                                ...prev,
                                [group.name]: {
                                  groupName: group.name,
                                  choiceLabel: choice.label,
                                  extraPrice: choice.extraPrice,
                                },
                              }));
                            }}
                            className={`p-2.5 rounded-xl text-xs font-medium border text-left flex items-center justify-between transition-all ${
                              isSelected
                                ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                                : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                            }`}
                          >
                            <span>{choice.label}</span>
                            {choice.extraPrice > 0 && (
                              <span className="text-[10px] text-amber-400 font-mono">
                                +${choice.extraPrice.toFixed(2)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Special Instructions */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-stone-300 block">Special Instructions</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Extra hot, sauce on the side, no cutlery needed..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="w-full p-3 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Quantity Selector */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-stone-300">Quantity</span>
                  <div className="flex items-center space-x-3 bg-stone-950 border border-stone-800 rounded-xl px-3 py-1">
                    <button
                      type="button"
                      onClick={() => setItemQuantity((q) => Math.max(1, q - 1))}
                      className="text-stone-400 hover:text-stone-100 font-bold text-sm px-1"
                    >
                      -
                    </button>
                    <span className="text-amber-400 font-bold font-mono text-sm">{itemQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setItemQuantity((q) => q + 1)}
                      className="text-stone-400 hover:text-stone-100 font-bold text-sm px-1"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-stone-950 border-t border-stone-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-400 block">Total</span>
                  <span className="text-lg font-bold font-mono text-amber-400">
                    $
                    {(
                      (activeCustomizeItem.price +
                        (Object.values(selectedOptionMap) as SelectedOption[]).reduce((sum, o) => sum + o.extraPrice, 0)) *
                      itemQuantity
                    ).toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={handleConfirmCustomization}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20"
                >
                  Confirm & Add to Cart
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
};
