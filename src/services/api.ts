import { MenuItem, Order, OrderStatus, TableReservation, AnalyticsSummary } from '../types';
import { INITIAL_MENU_ITEMS, INITIAL_ORDERS, INITIAL_RESERVATIONS } from '../data/initialData';

// Helper to manage localStorage fallback when server /api is not available (e.g., Netlify static deployment)
function getLocalStorageData<T>(key: string, defaultData: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(raw);
  } catch {
    return defaultData;
  }
}

function setLocalStorageData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('roost_storage_updated'));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

// Check if response is valid JSON from backend API
async function safeJsonFetch(url: string, options?: RequestInit): Promise<any> {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Not a JSON endpoint (likely static 404/HTML)');
  }
  return res.json();
}

// ----------------------------------------------------------------------
// MENU APIS
// ----------------------------------------------------------------------
export async function fetchMenu(): Promise<MenuItem[]> {
  try {
    return await safeJsonFetch('/api/menu');
  } catch {
    return getLocalStorageData<MenuItem[]>('roost_menu', INITIAL_MENU_ITEMS);
  }
}

export async function createMenuItem(item: Partial<MenuItem>): Promise<MenuItem> {
  const newItem: MenuItem = {
    ...item,
    id: `m_${Date.now()}`,
    name: item.name || 'New Culinary Dish',
    description: item.description || '',
    price: Number(item.price) || 0,
    category: item.category || 'Mains & Plates',
    image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    dietaryTags: item.dietaryTags || [],
    rating: 5.0,
    reviewsCount: 1,
    isAvailable: item.isAvailable ?? true,
    prepTimeMinutes: item.prepTimeMinutes || 10,
    calories: item.calories || 350,
  } as MenuItem;

  try {
    return await safeJsonFetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    });
  } catch {
    // Fallback to localStorage
    const menu = getLocalStorageData<MenuItem[]>('roost_menu', INITIAL_MENU_ITEMS);
    const updated = [newItem, ...menu];
    setLocalStorageData('roost_menu', updated);
    return newItem;
  }
}

export async function updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem> {
  try {
    return await safeJsonFetch(`/api/menu/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  } catch {
    const menu = getLocalStorageData<MenuItem[]>('roost_menu', INITIAL_MENU_ITEMS);
    let updatedItem: MenuItem | null = null;
    const updatedMenu = menu.map((m) => {
      if (m.id === id) {
        updatedItem = { ...m, ...updates };
        return updatedItem;
      }
      return m;
    });
    setLocalStorageData('roost_menu', updatedMenu);
    return updatedItem || ({ ...updates, id } as MenuItem);
  }
}

export async function deleteMenuItem(id: string): Promise<void> {
  try {
    await safeJsonFetch(`/api/menu/${id}`, { method: 'DELETE' });
  } catch {
    const menu = getLocalStorageData<MenuItem[]>('roost_menu', INITIAL_MENU_ITEMS);
    const updatedMenu = menu.filter((m) => m.id !== id);
    setLocalStorageData('roost_menu', updatedMenu);
  }
}

// ----------------------------------------------------------------------
// ORDERS APIS
// ----------------------------------------------------------------------
export async function fetchOrders(): Promise<Order[]> {
  try {
    return await safeJsonFetch('/api/orders');
  } catch {
    return getLocalStorageData<Order[]>('roost_orders', INITIAL_ORDERS);
  }
}

export async function createOrder(orderData: Partial<Order>): Promise<Order> {
  const now = new Date().toISOString();
  const orderId = `ROOST-${Math.floor(1000 + Math.random() * 9000)}`;

  const newOrder: Order = {
    id: orderId,
    customerName: orderData.customerName || 'Valued Guest',
    customerEmail: orderData.customerEmail || '',
    customerPhone: orderData.customerPhone || '',
    items: orderData.items || [],
    subtotal: orderData.subtotal || 0,
    tax: orderData.tax || 0,
    tip: orderData.tip || 0,
    deliveryFee: orderData.deliveryFee || 0,
    total: orderData.total || 0,
    status: 'placed',
    orderType: orderData.orderType || 'pickup',
    deliveryAddress: orderData.deliveryAddress,
    tableNumber: orderData.tableNumber,
    paymentMethod: orderData.paymentMethod || 'card',
    paymentStatus: 'paid',
    createdAt: now,
    updatedAt: now,
    estimatedTimeMinutes: orderData.estimatedTimeMinutes || 20,
    timeline: [
      {
        status: 'placed',
        timestamp: now,
        note: 'Order received by Cafe Roost system',
      },
    ],
    specialNotes: orderData.specialNotes,
  };

  try {
    return await safeJsonFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
  } catch {
    const orders = getLocalStorageData<Order[]>('roost_orders', INITIAL_ORDERS);
    const updated = [newOrder, ...orders];
    setLocalStorageData('roost_orders', updated);
    return newOrder;
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus, note?: string): Promise<Order> {
  try {
    return await safeJsonFetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note }),
    });
  } catch {
    const orders = getLocalStorageData<Order[]>('roost_orders', INITIAL_ORDERS);
    const now = new Date().toISOString();
    let updatedOrder: Order | null = null;

    let defaultNote = `Order status changed to ${status}`;
    if (status === 'confirmed') defaultNote = 'Kitchen team confirmed order';
    if (status === 'preparing') defaultNote = 'Chef is preparing your fresh artisanal meal';
    if (status === 'ready') defaultNote = 'Ready for pickup / table service!';
    if (status === 'delivered') defaultNote = 'Order served / delivered. Bon Appétit!';
    if (status === 'cancelled') defaultNote = 'Order was cancelled by management';

    const updatedOrders = orders.map((o) => {
      if (o.id === id) {
        updatedOrder = {
          ...o,
          status,
          updatedAt: now,
          timeline: [
            ...o.timeline,
            {
              status,
              timestamp: now,
              note: note || defaultNote,
            },
          ],
        };
        return updatedOrder;
      }
      return o;
    });

    setLocalStorageData('roost_orders', updatedOrders);
    return updatedOrder || (({ id, status } as unknown) as Order);
  }
}

// ----------------------------------------------------------------------
// TABLE RESERVATIONS APIS
// ----------------------------------------------------------------------
export async function fetchReservations(): Promise<TableReservation[]> {
  try {
    return await safeJsonFetch('/api/reservations');
  } catch {
    return getLocalStorageData<TableReservation[]>('roost_reservations', INITIAL_RESERVATIONS);
  }
}

export async function createReservation(data: Partial<TableReservation>): Promise<TableReservation> {
  const newRes: TableReservation = {
    id: `RES-${Math.floor(100 + Math.random() * 900)}`,
    customerName: data.customerName || 'Valued Guest',
    email: data.email || '',
    phone: data.phone || '',
    partySize: data.partySize || 2,
    date: data.date || new Date().toISOString().split('T')[0],
    time: data.time || '19:00',
    specialRequests: data.specialRequests || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  try {
    return await safeJsonFetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch {
    const reservations = getLocalStorageData<TableReservation[]>('roost_reservations', INITIAL_RESERVATIONS);
    const updated = [newRes, ...reservations];
    setLocalStorageData('roost_reservations', updated);
    return newRes;
  }
}

export async function updateReservationStatus(
  id: string,
  status: TableReservation['status']
): Promise<TableReservation> {
  try {
    return await safeJsonFetch(`/api/reservations/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  } catch {
    const reservations = getLocalStorageData<TableReservation[]>('roost_reservations', INITIAL_RESERVATIONS);
    let updatedRes: TableReservation | null = null;

    const updatedReservations = reservations.map((r) => {
      if (r.id === id) {
        updatedRes = { ...r, status };
        return updatedRes;
      }
      return r;
    });

    setLocalStorageData('roost_reservations', updatedReservations);
    return updatedRes || (({ id, status } as unknown) as TableReservation);
  }
}

// ----------------------------------------------------------------------
// ANALYTICS API
// ----------------------------------------------------------------------
export async function fetchAnalytics(): Promise<AnalyticsSummary> {
  try {
    return await safeJsonFetch('/api/analytics');
  } catch {
    const orders = getLocalStorageData<Order[]>('roost_orders', INITIAL_ORDERS);
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = validOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const activeOrdersCount = orders.filter((o) =>
      ['placed', 'confirmed', 'preparing', 'ready'].includes(o.status)
    ).length;

    const dishMap: Record<string, { count: number; revenue: number }> = {};
    orders.forEach((o) => {
      if (o.status !== 'cancelled') {
        o.items.forEach((item) => {
          const name = item.menuItem.name;
          if (!dishMap[name]) dishMap[name] = { count: 0, revenue: 0 };
          dishMap[name].count += item.quantity;
          dishMap[name].revenue += item.unitPrice * item.quantity;
        });
      }
    });

    const topDishes = Object.entries(dishMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const revenueByHour = [
      { hour: '8 AM', revenue: 240, orders: 12 },
      { hour: '10 AM', revenue: 580, orders: 28 },
      { hour: '12 PM', revenue: 1120, orders: 46 },
      { hour: '2 PM', revenue: 890, orders: 34 },
      { hour: '4 PM', revenue: 420, orders: 18 },
      { hour: '6 PM', revenue: 1350, orders: 52 },
      { hour: '8 PM', revenue: 980, orders: 38 },
      { hour: '10 PM', revenue: 310, orders: 14 },
    ];

    const catMap: Record<string, number> = {};
    orders.forEach((o) => {
      if (o.status !== 'cancelled') {
        o.items.forEach((item) => {
          const cat = item.menuItem.category;
          catMap[cat] = (catMap[cat] || 0) + item.unitPrice * item.quantity;
        });
      }
    });

    const categorySales = Object.entries(catMap).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));

    const ordersByStatus = [
      { status: 'placed', count: orders.filter((o) => o.status === 'placed').length },
      { status: 'confirmed', count: orders.filter((o) => o.status === 'confirmed').length },
      { status: 'preparing', count: orders.filter((o) => o.status === 'preparing').length },
      { status: 'ready', count: orders.filter((o) => o.status === 'ready').length },
      { status: 'delivered', count: orders.filter((o) => o.status === 'delivered').length },
    ];

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders,
      averageOrderValue: Number(averageOrderValue.toFixed(2)),
      activeOrdersCount,
      topDishes,
      revenueByHour,
      ordersByStatus,
      categorySales,
    };
  }
}

// ----------------------------------------------------------------------
// AI SOMMELIER CONCIERGE API
// ----------------------------------------------------------------------
export async function askAISommelier(prompt: string, dietaryPreferences?: string): Promise<string> {
  try {
    const data = await safeJsonFetch('/api/ai/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, dietaryPreferences }),
    });
    return data.reply;
  } catch {
    const fallbackOptions = [
      'For a rich and satisfying meal, I highly recommend our **Roost Wagyu Truffle Burger** paired with a chilled **Velvet Vanilla Cold Brew**. If you prefer something lighter, our **Avocado & Truffle Burrata Toast** is a top guest recommendation!',
      'If you are looking for an incredible artisanal beverage, try our **Ceremonial Uji Matcha Latte** whisked with oat milk, or our signature **Smoked Caramel Latte**. Pair either with our **Molten Belgian Dark Chocolate Cake**!',
      'For a wholesome vegetarian option, the **Wild Mushroom & Aged Parmesan Risotto** with porcini broth is unmatched. Pair it with our **Crispy Spicy Cauliflower Bites** as a starter!',
    ];
    return fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)];
  }
}

