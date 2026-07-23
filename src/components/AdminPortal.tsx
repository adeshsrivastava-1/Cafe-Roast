import React, { useState } from 'react';
import { MenuItem, Order, OrderStatus, TableReservation, AnalyticsSummary, Category, DietaryTag } from '../types';
import { updateOrderStatus, createMenuItem, updateMenuItem, deleteMenuItem, updateReservationStatus } from '../services/api';
import { LayoutDashboard, Utensils, BarChart3, Calendar, Plus, Edit2, Trash2, CheckCircle, Clock, Volume2, VolumeX, AlertCircle, RefreshCw, Lock, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';

interface AdminPortalProps {
  orders: Order[];
  menuItems: MenuItem[];
  reservations: TableReservation[];
  analytics: AnalyticsSummary | null;
  onRefreshData: () => void;
}

const CATEGORIES: Category[] = [
  'Artisanal Coffee & Tea',
  'Brunch & All Day',
  'Mains & Plates',
  'Small Plates & Tapas',
  'Desserts',
  'Cocktails & Beverages'
];

const DIETARY_LIST: DietaryTag[] = ['Chef Special', 'Vegan', 'Vegetarian', 'Gluten-Free', 'Organic', 'Nut-Free'];

const PIE_COLORS = ['#f59e0b', '#d97706', '#b45309', '#78350f', '#fbbf24', '#fef08a'];

export const AdminPortal: React.FC<AdminPortalProps> = ({
  orders,
  menuItems,
  reservations,
  analytics,
  onRefreshData,
}) => {
  // Owner Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => sessionStorage.getItem('roost_owner_authenticated') === 'true'
  );
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'queue' | 'menu' | 'analytics' | 'reservations'>('queue');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Menu CMS Modal
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);

  // New Item Form State
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('14.50');
  const [formCategory, setFormCategory] = useState<Category>('Mains & Plates');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80');
  const [formDietary, setFormDietary] = useState<DietaryTag[]>(['Chef Special']);
  const [formPrepTime, setFormPrepTime] = useState('15');

  // Handle Owner Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const validCodes = ['1234', 'roost123', 'admin', 'owner', 'caferoost'];
    if (validCodes.includes(passcode.trim().toLowerCase())) {
      setIsAuthenticated(true);
      sessionStorage.setItem('roost_owner_authenticated', 'true');
      setAuthError('');
      setPasscode('');
    } else {
      setAuthError('Invalid owner passcode. Try PIN: 1234 or roost123');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('roost_owner_authenticated');
  };

  // Handle Order Status Update
  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      onRefreshData();
    } catch (err) {
      console.error('Failed to change status:', err);
    }
  };

  // Toggle Out of Stock
  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await updateMenuItem(item.id, { isAvailable: !item.isAvailable });
      onRefreshData();
    } catch (err) {
      console.error('Failed to toggle availability:', err);
    }
  };

  // Delete Dish
  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      try {
        await deleteMenuItem(id);
        onRefreshData();
      } catch (err) {
        console.error('Failed to delete item:', err);
      }
    }
  };

  // Save Dish (Add or Edit)
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateMenuItem(editingItem.id, {
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
          category: formCategory,
          image: formImage,
          dietaryTags: formDietary,
          prepTimeMinutes: parseInt(formPrepTime, 10),
        });
      } else {
        await createMenuItem({
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
          category: formCategory,
          image: formImage,
          dietaryTags: formDietary,
          prepTimeMinutes: parseInt(formPrepTime, 10),
          isAvailable: true,
        });
      }
      setIsNewItemModalOpen(false);
      setEditingItem(null);
      onRefreshData();
    } catch (err) {
      console.error('Failed to save item:', err);
    }
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormDescription(item.description);
    setFormPrice(item.price.toString());
    setFormCategory(item.category);
    setFormImage(item.image);
    setFormDietary(item.dietaryTags);
    setFormPrepTime(item.prepTimeMinutes.toString());
    setIsNewItemModalOpen(true);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormName('');
    setFormDescription('');
    setFormPrice('12.00');
    setFormCategory('Mains & Plates');
    setFormImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80');
    setFormDietary(['Chef Special']);
    setFormPrepTime('12');
    setIsNewItemModalOpen(true);
  };

  if (!isAuthenticated) {
    return (
      <div className="py-16 bg-stone-900 text-stone-100 min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-stone-950 border border-amber-900/40 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle decorative glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-stone-100">Owner Access Verification</h2>
            <p className="text-xs text-stone-400 leading-relaxed">
              The Cafe Roost Management Portal, Kitchen Queue, and Financial Analytics are restricted to authorized owners and management.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1.5 uppercase tracking-wider">
                Owner Passcode / PIN
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Enter Owner PIN (e.g., 1234)"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 text-sm focus:outline-none focus:border-amber-500 transition-all font-mono"
                />
                <KeyRound className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
              </div>
            </div>

            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-red-950/50 border border-red-800/50 text-red-300 text-xs flex items-center space-x-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{authError}</span>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Unlock Owner Portal</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-900 text-center">
            <p className="text-[11px] text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-lg py-2 px-3 inline-block font-mono">
              Demo Security PIN: <strong className="text-amber-300 font-bold">1234</strong> or <strong className="text-amber-300 font-bold">roost123</strong>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-8 bg-stone-900 text-stone-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Admin Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-5">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <LayoutDashboard className="w-4 h-4" />
              <span>Cafe Roost Restaurant Management Portal</span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-bold">
                Owner Verified
              </span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-stone-100">Kitchen & Executive Dashboard</h2>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onRefreshData}
              className="p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-300 hover:text-stone-100 flex items-center space-x-1.5 text-xs"
              title="Refresh live data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sync Data</span>
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2.5 rounded-xl border text-xs flex items-center space-x-1.5 transition-all ${
                soundEnabled
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-stone-950 border-stone-800 text-stone-500'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Kitchen Bell On' : 'Muted'}</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-2.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800/40 text-red-300 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition-all"
              title="Lock portal and logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Portal</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-stone-800 text-xs font-medium">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all ${
              activeTab === 'queue'
                ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Live Order Queue</span>
            <span className="px-1.5 py-0.2 bg-stone-900 text-amber-400 rounded-full font-mono text-[10px]">
              {orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all ${
              activeTab === 'menu'
                ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Menu CMS ({menuItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all ${
              activeTab === 'analytics'
                ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Revenue & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all ${
              activeTab === 'reservations'
                ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Table Reservations ({reservations.length})</span>
          </button>
        </div>

        {/* Tab 1: Live Kitchen Order Board */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orders.map((order) => {
                const isActive = order.status !== 'delivered' && order.status !== 'cancelled';
                return (
                  <motion.div
                    key={order.id}
                    layout
                    className={`bg-stone-950 border rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xl ${
                      isActive ? 'border-amber-500/50' : 'border-stone-800 opacity-60'
                    }`}
                  >
                    {/* Header */}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-amber-400 text-sm">{order.id}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {order.status}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-stone-300 font-medium">
                        <p className="font-bold text-stone-100">{order.customerName}</p>
                        <p className="text-stone-400 text-[11px]">
                          {order.orderType === 'dine_in' ? `Table: ${order.tableNumber}` : order.orderType === 'delivery' ? `Delivery: ${order.deliveryAddress}` : 'Counter Pickup'}
                        </p>
                      </div>
                    </div>

                    {/* Items List */}
                    <div className="bg-stone-900 border border-stone-800 rounded-xl p-3 divide-y divide-stone-800 text-xs space-y-2">
                      {order.items.map((item) => (
                        <div key={item.cartItemId} className="pt-2 first:pt-0 flex justify-between">
                          <div>
                            <span className="font-bold text-stone-100">{item.quantity}x</span> {item.menuItem.name}
                            {item.selectedOptions.length > 0 && (
                              <p className="text-[10px] text-amber-400">
                                {item.selectedOptions.map((o) => o.choiceLabel).join(', ')}
                              </p>
                            )}
                          </div>
                          <span className="font-mono text-stone-300">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {order.specialNotes && (
                      <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/40 text-[11px] text-amber-200">
                        <span className="font-bold block">Guest Note:</span> "{order.specialNotes}"
                      </div>
                    )}

                    {/* Status Advance Controls */}
                    <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-amber-400">${order.total.toFixed(2)}</span>

                      <div className="flex items-center space-x-1.5">
                        {order.status === 'placed' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'confirmed')}
                            className="px-3 py-1.5 bg-amber-500 text-stone-950 font-bold rounded-lg hover:bg-amber-400 transition-all text-xs"
                          >
                            Accept Order
                          </button>
                        )}
                        {order.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'preparing')}
                            className="px-3 py-1.5 bg-amber-500 text-stone-950 font-bold rounded-lg hover:bg-amber-400 transition-all text-xs"
                          >
                            Start Cook
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'ready')}
                            className="px-3 py-1.5 bg-emerald-500 text-stone-950 font-bold rounded-lg hover:bg-emerald-400 transition-all text-xs"
                          >
                            Mark Ready
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'delivered')}
                            className="px-3 py-1.5 bg-emerald-600 text-stone-950 font-bold rounded-lg hover:bg-emerald-500 transition-all text-xs"
                          >
                            Mark Completed
                          </button>
                        )}
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'cancelled')}
                            className="p-1.5 text-stone-500 hover:text-red-400"
                            title="Cancel Order"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Menu CMS */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-serif font-bold text-stone-100">Dishes & Beverage Catalogue</h3>
              <button
                onClick={openAddModal}
                className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Dish</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-stone-950 border border-stone-800 rounded-xl p-4 flex gap-3 items-center justify-between"
                >
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />

                  <div className="flex-1 min-w-0 px-2">
                    <h4 className="text-xs font-bold text-stone-100 truncate">{item.name}</h4>
                    <p className="text-[10px] text-stone-400">{item.category}</p>
                    <span className="font-mono font-bold text-amber-400 text-xs">${item.price.toFixed(2)}</span>
                  </div>

                  <div className="flex flex-col space-y-1 text-xs">
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        item.isAvailable ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                    </button>

                    <div className="flex items-center space-x-1 justify-end pt-1">
                      <button onClick={() => openEditModal(item)} className="p-1 text-stone-400 hover:text-amber-400">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDeleteItem(item.id)} className="p-1 text-stone-400 hover:text-red-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Analytics Overview */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-stone-950 border border-stone-800 p-4 rounded-xl">
                <span className="text-[11px] text-stone-400 uppercase font-semibold">Total Revenue</span>
                <p className="text-2xl font-mono font-bold text-amber-400 mt-1">${analytics.totalRevenue.toFixed(2)}</p>
              </div>

              <div className="bg-stone-950 border border-stone-800 p-4 rounded-xl">
                <span className="text-[11px] text-stone-400 uppercase font-semibold">Total Orders</span>
                <p className="text-2xl font-mono font-bold text-stone-100 mt-1">{analytics.totalOrders}</p>
              </div>

              <div className="bg-stone-950 border border-stone-800 p-4 rounded-xl">
                <span className="text-[11px] text-stone-400 uppercase font-semibold">Avg Order Value</span>
                <p className="text-2xl font-mono font-bold text-amber-400 mt-1">${analytics.averageOrderValue.toFixed(2)}</p>
              </div>

              <div className="bg-stone-950 border border-stone-800 p-4 rounded-xl">
                <span className="text-[11px] text-stone-400 uppercase font-semibold">Active Orders</span>
                <p className="text-2xl font-mono font-bold text-emerald-400 mt-1">{analytics.activeOrdersCount}</p>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Hourly Revenue Area Chart */}
              <div className="bg-stone-950 border border-stone-800 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Hourly Revenue Trend ($)</h4>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.revenueByHour}>
                      <XAxis dataKey="hour" stroke="#78716c" fontSize={11} />
                      <YAxis stroke="#78716c" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderColor: '#44403c' }} />
                      <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Seller Bar Chart */}
              <div className="bg-stone-950 border border-stone-800 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-stone-200 uppercase tracking-wider">Top Selling Menu Items</h4>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.topDishes}>
                      <XAxis dataKey="name" stroke="#78716c" fontSize={10} />
                      <YAxis stroke="#78716c" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#1c1917', borderColor: '#44403c' }} />
                      <Bar dataKey="revenue" fill="#d97706" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 4: Reservations */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            <h3 className="text-base font-serif font-bold text-stone-100">Guest Table Booking Queue</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reservations.map((res) => (
                <div key={res.id} className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-amber-400 text-sm">{res.id}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300">
                      {res.status}
                    </span>
                  </div>

                  <div className="text-xs space-y-1">
                    <p className="font-bold text-stone-100">{res.customerName} ({res.partySize} Guests)</p>
                    <p className="text-stone-400">{res.date} at {res.time}</p>
                    <p className="text-stone-400">{res.phone} • {res.email}</p>
                    {res.specialRequests && <p className="text-amber-200/80 italic">"{res.specialRequests}"</p>}
                  </div>

                  <div className="pt-2 border-t border-stone-800 flex justify-end space-x-2">
                    {res.status === 'pending' && (
                      <button
                        onClick={async () => {
                          await updateReservationStatus(res.id, 'confirmed');
                          onRefreshData();
                        }}
                        className="px-3 py-1 bg-amber-500 text-stone-950 font-bold text-xs rounded-lg"
                      >
                        Confirm Booking
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit Dish Modal */}
      {isNewItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm">
          <div className="bg-stone-900 border border-stone-800 w-full max-w-md rounded-2xl p-6 text-stone-100 space-y-4">
            <h3 className="text-lg font-serif font-bold text-stone-100">
              {editingItem ? 'Edit Dish' : 'Add New Menu Item'}
            </h3>

            <form onSubmit={handleSaveItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-400 mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-400 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                  />
                </div>

                <div>
                  <label className="block text-stone-400 mb-1">Prep Time (Mins)</label>
                  <input
                    type="number"
                    required
                    value={formPrepTime}
                    onChange={(e) => setFormPrepTime(e.target.value)}
                    className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as Category)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-stone-400 mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="w-full p-2.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewItemModalOpen(false)}
                  className="px-4 py-2 bg-stone-800 text-stone-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-xl"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
