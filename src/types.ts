export type Category = 
  | 'All'
  | 'Artisanal Coffee & Tea'
  | 'Brunch & All Day'
  | 'Mains & Plates'
  | 'Small Plates & Tapas'
  | 'Desserts'
  | 'Cocktails & Beverages';

export type DietaryTag = 'Vegan' | 'Vegetarian' | 'Gluten-Free' | 'Nut-Free' | 'Chef Special' | 'Organic';

export interface MenuOptionGroup {
  name: string; // e.g. "Choice of Milk", "Spice Level", "Roast Type"
  required: boolean;
  choices: {
    label: string;
    extraPrice: number;
  }[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  dietaryTags: DietaryTag[];
  isAvailable: boolean;
  isChefSpecial?: boolean;
  prepTimeMinutes: number;
  calories?: number;
  rating: number;
  reviewsCount: number;
  options?: MenuOptionGroup[];
}

export interface SelectedOption {
  groupName: string;
  choiceLabel: string;
  extraPrice: number;
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  unitPrice: number;
}

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export type OrderType = 'pickup' | 'delivery' | 'dine_in';

export interface TimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  tip: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  orderType: OrderType;
  deliveryAddress?: string;
  tableNumber?: string;
  paymentMethod: 'card' | 'apple_pay' | 'cash';
  paymentStatus: 'paid' | 'pending';
  createdAt: string;
  updatedAt: string;
  estimatedTimeMinutes: number;
  timeline: TimelineEntry[];
  specialNotes?: string;
}

export interface TableReservation {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  partySize: number;
  date: string;
  time: string;
  specialRequests?: string;
  status: 'pending' | 'confirmed' | 'seated' | 'cancelled';
  createdAt: string;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  activeOrdersCount: number;
  topDishes: { name: string; count: number; revenue: number }[];
  revenueByHour: { hour: string; revenue: number; orders: number }[];
  ordersByStatus: { status: string; count: number }[];
  categorySales: { name: string; value: number }[];
}
