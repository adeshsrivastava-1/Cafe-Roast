import React, { useState, useEffect, useCallback } from 'react';
import { MenuItem, CartItem, Order, TableReservation, AnalyticsSummary, OrderType } from './types';
import { fetchMenu, fetchOrders, fetchReservations, fetchAnalytics } from './services/api';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LiveOrderTracker } from './components/LiveOrderTracker';
import { AdminPortal } from './components/AdminPortal';
import { TableReservationModal } from './components/TableReservationModal';
import { AISommelierModal } from './components/AISommelierModal';
import { Footer } from './components/Footer';

export default function App() {
  // Navigation & Modal Views
  const [activeView, setActiveView] = useState<'storefront' | 'customer' | 'admin'>('storefront');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [checkoutOrderType, setCheckoutOrderType] = useState<OrderType>('dine_in');
  const [checkoutTipPercent, setCheckoutTipPercent] = useState(18);

  // Server Data Stores
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);

  // Load Data
  const loadInitialData = useCallback(async () => {
    try {
      const [m, o, r, a] = await Promise.all([
        fetchMenu(),
        fetchOrders(),
        fetchReservations(),
        fetchAnalytics(),
      ]);
      setMenuItems(m);
      setOrders(o);
      setReservations(r);
      setAnalytics(a);
    } catch (err) {
      console.error('Data loading error:', err);
    } finally {
      setIsLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();

    const handleStorageUpdate = () => {
      loadInitialData();
    };
    window.addEventListener('roost_storage_updated', handleStorageUpdate);

    // Setup Server-Sent Events (SSE) Real-Time Order Stream
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/orders/stream');

      eventSource.addEventListener('order_created', (e) => {
        try {
          const newOrder: Order = JSON.parse(e.data);
          setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
          fetchAnalytics().then(setAnalytics).catch(console.error);
        } catch (err) {
          console.error('SSE order_created parse error:', err);
        }
      });

      eventSource.addEventListener('order_updated', (e) => {
        try {
          const updatedOrder: Order = JSON.parse(e.data);
          setOrders((prev) =>
            prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
          );
          fetchAnalytics().then(setAnalytics).catch(console.error);
        } catch (err) {
          console.error('SSE order_updated parse error:', err);
        }
      });

      eventSource.addEventListener('menu_updated', () => {
        fetchMenu().then(setMenuItems).catch(console.error);
      });

      eventSource.addEventListener('reservation_created', () => {
        fetchReservations().then(setReservations).catch(console.error);
      });

      eventSource.addEventListener('reservation_updated', () => {
        fetchReservations().then(setReservations).catch(console.error);
      });
    } catch (err) {
      console.warn('SSE not supported or failed to connect:', err);
    }

    return () => {
      window.removeEventListener('roost_storage_updated', handleStorageUpdate);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [loadInitialData]);

  // Cart Handlers
  const handleAddToCart = (item: CartItem) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (ci) =>
          ci.menuItem.id === item.menuItem.id &&
          JSON.stringify(ci.selectedOptions) === JSON.stringify(item.selectedOptions) &&
          ci.specialInstructions === item.specialInstructions
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += item.quantity;
        return updated;
      }
      return [...prev, item];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveCartItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleProceedToCheckout = (orderType: OrderType, tipPercent: number) => {
    setCheckoutOrderType(orderType);
    setCheckoutTipPercent(tipPercent);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (newOrder: Order) => {
    setCartItems([]);
    setIsCheckoutOpen(false);
    setOrders((prev) => [newOrder, ...prev]);
    setActiveView('customer'); // Direct customer to Live Tracker view!
  };

  const handleReorder = (pastOrder: Order) => {
    const reorderCartItems: CartItem[] = pastOrder.items.map((item, idx) => ({
      cartItemId: `${item.menuItem.id}_reorder_${Date.now()}_${idx}`,
      menuItem: item.menuItem,
      quantity: item.quantity,
      selectedOptions: item.selectedOptions || [],
      unitPrice: item.unitPrice,
    }));

    setCartItems((prev) => [...prev, ...reorderCartItems]);
    setIsCartOpen(true);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-amber-500 selection:text-stone-950">
      
      {/* Top Navbar */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        cartCount={cartCount}
        cartTotal={cartTotal}
        setIsCartOpen={setIsCartOpen}
        setIsReservationOpen={setIsReservationOpen}
        setIsAIOpen={setIsAIOpen}
        activeOrdersCount={activeOrdersCount}
      />

      {/* Main Views Switcher */}
      <main className="flex-1">
        {activeView === 'storefront' && (
          <>
            <HeroSection
              onExploreMenu={() => {
                const el = document.getElementById('menu-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              onBookTable={() => setIsReservationOpen(true)}
              onTrackOrder={() => setActiveView('customer')}
              onOpenAI={() => setIsAIOpen(true)}
            />

            <MenuSection
              menuItems={menuItems}
              onAddToCart={handleAddToCart}
              isLoading={isLoadingMenu}
            />
          </>
        )}

        {activeView === 'customer' && (
          <LiveOrderTracker
            orders={orders}
            onReorder={handleReorder}
          />
        )}

        {activeView === 'admin' && (
          <AdminPortal
            orders={orders}
            menuItems={menuItems}
            reservations={reservations}
            analytics={analytics}
            onRefreshData={loadInitialData}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        orderType={checkoutOrderType}
        tipPercent={checkoutTipPercent}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Table Reservation Modal */}
      <TableReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        onSuccess={loadInitialData}
      />

      {/* AI Sommelier Concierge Modal */}
      <AISommelierModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
      />

    </div>
  );
}
