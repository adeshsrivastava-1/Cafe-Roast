import { MenuItem, Order, TableReservation } from '../types';

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm1',
    name: 'Velvet Vanilla Cold Brew',
    description: 'Slow-steeped 18-hour single-origin Ethiopian cold brew with Madagascar vanilla bean cream and cocoa dusting.',
    price: 6.50,
    category: 'Artisanal Coffee & Tea',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Organic', 'Chef Special'],
    isAvailable: true,
    isChefSpecial: true,
    prepTimeMinutes: 5,
    calories: 140,
    rating: 4.9,
    reviewsCount: 128,
    options: [
      {
        name: 'Milk Choice',
        required: true,
        choices: [
          { label: 'Whole Milk', extraPrice: 0 },
          { label: 'Oat Milk (Barista Blend)', extraPrice: 0.75 },
          { label: 'Almond Milk', extraPrice: 0.75 },
          { label: 'Coconut Milk', extraPrice: 0.75 },
        ]
      },
      {
        name: 'Sweetness',
        required: false,
        choices: [
          { label: 'Regular Sweetness', extraPrice: 0 },
          { label: 'Less Sweet (50%)', extraPrice: 0 },
          { label: 'Unsweetened', extraPrice: 0 },
        ]
      }
    ]
  },
  {
    id: 'm2',
    name: 'Smoked Caramel Latte',
    description: 'Double espresso pulled over house-made smoked salted caramel syrup, steamed velvet milk, and gold flake garnish.',
    price: 7.00,
    category: 'Artisanal Coffee & Tea',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian'],
    isAvailable: true,
    prepTimeMinutes: 6,
    calories: 220,
    rating: 4.8,
    reviewsCount: 94,
    options: [
      {
        name: 'Roast Profile',
        required: false,
        choices: [
          { label: 'Roost Signature Roast', extraPrice: 0 },
          { label: 'Dark Espresso Roast', extraPrice: 0 },
          { label: 'Decaf Espresso', extraPrice: 0 },
        ]
      }
    ]
  },
  {
    id: 'm3',
    name: 'Ceremonial Uji Matcha Latte',
    description: 'First-harvest Kyoto ceremonial grade matcha whisked to perfection with steamed oat milk and raw wildflower honey.',
    price: 7.50,
    category: 'Artisanal Coffee & Tea',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian', 'Organic'],
    isAvailable: true,
    prepTimeMinutes: 5,
    calories: 160,
    rating: 4.95,
    reviewsCount: 112,
  },
  {
    id: 'm4',
    name: 'Avocado & Truffle Burrata Toast',
    description: 'Smashed Hass avocado, fresh Italian burrata, heirloom cherry tomatoes, white truffle oil drizzled over toasted sourdough.',
    price: 16.50,
    category: 'Brunch & All Day',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian', 'Chef Special'],
    isAvailable: true,
    isChefSpecial: true,
    prepTimeMinutes: 12,
    calories: 520,
    rating: 4.9,
    reviewsCount: 204,
    options: [
      {
        name: 'Add Protein',
        required: false,
        choices: [
          { label: 'Poached Organic Egg', extraPrice: 2.50 },
          { label: 'Smoked Atlantic Salmon', extraPrice: 5.00 },
          { label: 'Crispy Bacon Strips', extraPrice: 3.50 },
        ]
      }
    ]
  },
  {
    id: 'm5',
    name: 'Roost Signature Eggs Benedict',
    description: 'Poached farm eggs, slow-cooked maple smoked pork belly, yuzu hollandaise sauce on artisanal English muffin.',
    price: 18.00,
    category: 'Brunch & All Day',
    image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Chef Special'],
    isAvailable: true,
    isChefSpecial: true,
    prepTimeMinutes: 15,
    calories: 680,
    rating: 4.88,
    reviewsCount: 175,
  },
  {
    id: 'm6',
    name: 'House Granola & Berry Acai Bowl',
    description: 'Organic Amazonian acai blend topped with toasted almond flax granola, fresh blackberries, kiwi, dragon fruit & coconut flakes.',
    price: 14.00,
    category: 'Brunch & All Day',
    image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegan', 'Gluten-Free', 'Organic'],
    isAvailable: true,
    prepTimeMinutes: 8,
    calories: 380,
    rating: 4.75,
    reviewsCount: 88,
  },
  {
    id: 'm7',
    name: 'Roost Wagyu Truffle Burger',
    description: 'A5 Wagyu beef patty, aged Gruyere cheese, caramelized balsamic onions, black truffle aioli on toasted brioche bun with herb fries.',
    price: 22.00,
    category: 'Mains & Plates',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Chef Special'],
    isAvailable: true,
    isChefSpecial: true,
    prepTimeMinutes: 18,
    calories: 940,
    rating: 4.96,
    reviewsCount: 310,
    options: [
      {
        name: 'Doneness',
        required: true,
        choices: [
          { label: 'Medium Rare', extraPrice: 0 },
          { label: 'Medium', extraPrice: 0 },
          { label: 'Medium Well', extraPrice: 0 },
          { label: 'Well Done', extraPrice: 0 },
        ]
      },
      {
        name: 'Side Choice',
        required: true,
        choices: [
          { label: 'Truffle Parmesan Fries', extraPrice: 0 },
          { label: 'Sweet Potato Fries', extraPrice: 1.50 },
          { label: 'Organic Garden Greens', extraPrice: 0 },
        ]
      }
    ]
  },
  {
    id: 'm8',
    name: 'Pan-Seared Salmon & Quinoa Bowl',
    description: 'Sustainably caught Atlantic salmon fillet, warm tri-color quinoa, roasted baby carrots, avocado, microgreens with lemon herb vinaigrette.',
    price: 24.50,
    category: 'Mains & Plates',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Gluten-Free', 'Nut-Free'],
    isAvailable: true,
    prepTimeMinutes: 16,
    calories: 620,
    rating: 4.85,
    reviewsCount: 142,
  },
  {
    id: 'm9',
    name: 'Wild Mushroom & Aged Parmesan Risotto',
    description: 'Creamy Carnaroli rice cooked with porcini broth, roasted chanterelles, black truffle essence, and 24-month Parmigiano Reggiano.',
    price: 21.00,
    category: 'Mains & Plates',
    image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    isAvailable: true,
    prepTimeMinutes: 20,
    calories: 580,
    rating: 4.91,
    reviewsCount: 98,
  },
  {
    id: 'm10',
    name: 'Crispy Spicy Cauliflower Bites',
    description: 'Panko crust cauliflower florets tossed in sweet chili honey glaze, garlic chives, sesame seeds, and lemon vegan aioli.',
    price: 12.50,
    category: 'Small Plates & Tapas',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegan', 'Vegetarian'],
    isAvailable: true,
    prepTimeMinutes: 10,
    calories: 340,
    rating: 4.78,
    reviewsCount: 115,
  },
  {
    id: 'm11',
    name: 'Artisanal Charcuterie & Cheese Board',
    description: 'Prosciutto di Parma, artisanal chorizo, aged Manchego, triple cream Brie, fig chutney, candied walnuts, sourdough crackers.',
    price: 26.00,
    category: 'Small Plates & Tapas',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Chef Special'],
    isAvailable: true,
    isChefSpecial: true,
    prepTimeMinutes: 10,
    calories: 780,
    rating: 4.94,
    reviewsCount: 160,
  },
  {
    id: 'm12',
    name: 'Molten Belgian Dark Chocolate Cake',
    description: 'Warm cocoa cake with oozing 70% Callebaut chocolate center, paired with Madagascar vanilla bean gelato and fresh raspberries.',
    price: 11.50,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian'],
    isAvailable: true,
    prepTimeMinutes: 12,
    calories: 550,
    rating: 4.95,
    reviewsCount: 220,
  },
  {
    id: 'm13',
    name: 'Pistachio & Sicilian Olive Oil Cake',
    description: 'Moist golden olive oil cake layered with crushed Bronte pistachios, orange blossom glaze, and whipped ricotta cream.',
    price: 10.50,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Vegetarian', 'Organic'],
    isAvailable: true,
    prepTimeMinutes: 5,
    calories: 420,
    rating: 4.82,
    reviewsCount: 84,
  },
  {
    id: 'm14',
    name: 'Roost Smoked Espresso Old Fashioned',
    description: 'Bourbon infused with dark roasted espresso beans, angostura bitters, orange peel, and hickory wood smoke.',
    price: 15.00,
    category: 'Cocktails & Beverages',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
    dietaryTags: ['Chef Special'],
    isAvailable: true,
    prepTimeMinutes: 5,
    calories: 190,
    rating: 4.92,
    reviewsCount: 105,
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ROOST-8092',
    customerName: 'Sophia Montgomery',
    customerEmail: 'sophia.m@example.com',
    customerPhone: '+1 (555) 234-5678',
    items: [
      {
        cartItemId: 'c1',
        menuItem: INITIAL_MENU_ITEMS[3], // Avocado toast
        quantity: 1,
        selectedOptions: [{ groupName: 'Add Protein', choiceLabel: 'Poached Organic Egg', extraPrice: 2.50 }],
        unitPrice: 19.00
      },
      {
        cartItemId: 'c2',
        menuItem: INITIAL_MENU_ITEMS[0], // Velvet vanilla cold brew
        quantity: 1,
        selectedOptions: [{ groupName: 'Milk Choice', choiceLabel: 'Oat Milk (Barista Blend)', extraPrice: 0.75 }],
        unitPrice: 7.25
      }
    ],
    subtotal: 26.25,
    tax: 2.36,
    tip: 5.00,
    deliveryFee: 0,
    total: 33.61,
    status: 'preparing',
    orderType: 'dine_in',
    tableNumber: 'Table 14',
    paymentMethod: 'card',
    paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    estimatedTimeMinutes: 15,
    timeline: [
      { status: 'placed', timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(), note: 'Order received at Kitchen Display System' },
      { status: 'confirmed', timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), note: 'Confirmed by Chef Marc' },
      { status: 'preparing', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), note: 'Plating dishes & pulling espresso shots' }
    ],
    specialNotes: 'Extra crispy sourdough if possible, please!'
  },
  {
    id: 'ROOST-8091',
    customerName: 'Ethan Carter',
    customerEmail: 'ethan.c@example.com',
    customerPhone: '+1 (555) 876-5432',
    items: [
      {
        cartItemId: 'c3',
        menuItem: INITIAL_MENU_ITEMS[6], // Wagyu Burger
        quantity: 2,
        selectedOptions: [{ groupName: 'Doneness', choiceLabel: 'Medium Rare', extraPrice: 0 }, { groupName: 'Side Choice', choiceLabel: 'Truffle Parmesan Fries', extraPrice: 0 }],
        unitPrice: 22.00
      },
      {
        cartItemId: 'c4',
        menuItem: INITIAL_MENU_ITEMS[11], // Lava cake
        quantity: 1,
        selectedOptions: [],
        unitPrice: 11.50
      }
    ],
    subtotal: 55.50,
    tax: 4.99,
    tip: 8.50,
    deliveryFee: 3.99,
    total: 72.98,
    status: 'ready',
    orderType: 'delivery',
    deliveryAddress: '742 Evergreen Terrace, Suite 4B, San Francisco, CA',
    paymentMethod: 'apple_pay',
    paymentStatus: 'paid',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    estimatedTimeMinutes: 30,
    timeline: [
      { status: 'placed', timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(), note: 'Order placed online' },
      { status: 'confirmed', timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(), note: 'Kitchen accepted order' },
      { status: 'preparing', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), note: 'Grilling Wagyu patties & baking lava cake' },
      { status: 'ready', timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), note: 'Packaged in thermal container for courier pickup' }
    ]
  }
];

export const INITIAL_RESERVATIONS: TableReservation[] = [
  {
    id: 'RES-101',
    customerName: 'Dr. Evelyn Vance',
    email: 'evelyn.vance@example.com',
    phone: '+1 (555) 998-1122',
    partySize: 4,
    date: '2026-07-23',
    time: '19:30',
    specialRequests: 'Anniversary celebration. Quiet booth near window preferred.',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: 'RES-102',
    customerName: 'Marcus Sterling',
    email: 'm.sterling@example.com',
    phone: '+1 (555) 334-4455',
    partySize: 2,
    date: '2026-07-23',
    time: '20:00',
    specialRequests: 'Wine pairing recommendation upon arrival.',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
  }
];
