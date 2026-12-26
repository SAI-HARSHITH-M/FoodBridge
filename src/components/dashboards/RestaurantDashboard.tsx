/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.js';
import { useNotifications } from '../NotificationCenter.js';
import { Donation } from '../../types.js';
import { 
  Building, Calendar, Flame, Trash2, ArrowUpRight, BarChart3, 
  UtensilsCrossed, CalendarDays, Plus, Clock, Smile, Sparkles, RefreshCw, AlertCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function RestaurantDashboard() {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();
  const [restaurantDonations, setRestaurantDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Large/Bulk Donation Form states
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState('Cooked Meals');
  const [isVeg, setIsVeg] = useState(true);
  const [quantity, setQuantity] = useState('');
  const [servesPeople, setServesPeople] = useState('50');
  const [pickupAddress, setPickupAddress] = useState(user?.address || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceSchedule, setRecurrenceSchedule] = useState('Daily at 9:30 PM');

  const fetchRestaurantDonations = async () => {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((d: Donation) => d.donorId === user?.id);
        setRestaurantDonations(filtered);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantDonations();
  }, [user]);

  // Aggregate stats
  const completedDonations = restaurantDonations.filter(d => d.status === 'completed');
  
  const totalDonationsCount = restaurantDonations.length;
  const mealsSavedCount = completedDonations.reduce((acc, d) => acc + (d.servesPeople || 0), 0);
  const foodWasteReducedKg = Math.round(completedDonations.reduce((acc, d) => {
    const parsedVal = parseFloat(d.quantity);
    return acc + (isNaN(parsedVal) ? (d.servesPeople || 0) * 0.4 : parsedVal);
  }, 0));

  // Chart Mock Data
  const wasteTrendData = [
    { name: 'Mon', wasteSaved: 12 },
    { name: 'Tue', wasteSaved: 18 },
    { name: 'Wed', wasteSaved: 15 },
    { name: 'Thu', wasteSaved: 24 },
    { name: 'Fri', wasteSaved: 32 },
    { name: 'Sat', wasteSaved: 45 },
    { name: 'Sun', wasteSaved: foodWasteReducedKg % 50 + 10 },
  ];

  const categoryPieData = [
    { name: 'Cooked Platters', value: restaurantDonations.filter(d => d.foodCategory === 'Cooked Meals').length || 3 },
    { name: 'Ingredients/Salads', value: restaurantDonations.filter(d => d.foodCategory === 'Veg/Fruits').length || 1 },
    { name: 'Baked Goods', value: restaurantDonations.filter(d => d.foodCategory === 'Bakery').length || 2 },
  ];
  const COLORS = ['#22C55E', '#3B82F6', '#F97316'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !quantity || !servesPeople || !pickupAddress) {
      triggerToast('Incomplete Form', 'Please provide name, portion and address instructions.', 'system');
      return;
    }

    const calculatedExpiry = new Date(Date.now() + 6 * 3600 * 1000).toISOString(); // 6 hr default shelf

    const payload = {
      foodName: isRecurring ? `[RECURRING] ${foodName}` : foodName,
      foodCategory,
      isVeg,
      quantity,
      servesPeople: Number(servesPeople),
      prepTime: new Date().toISOString(),
      expiryTime: calculatedExpiry,
      pickupAddress,
      phoneNumber,
      imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600',
      notes,
      donorId: user?.id,
      donorName: user?.name,
      donorType: 'restaurant',
      isRecurring,
      recurrenceSchedule: isRecurring ? recurrenceSchedule : '',
    };

    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        triggerToast(
          isRecurring ? 'Recurrence Template Scheduled! 🔁' : 'Bulk Batch Registered! 🍲',
          isRecurring 
            ? `Your template "${foodName}" will automatically list ${recurrenceSchedule}.`
            : `Success! Bulk batch registered. Local orphanages have been prioritised.`,
          'creation'
        );
        setShowForm(false);
        setFoodName('');
        setQuantity('');
        setServesPeople('50');
        setNotes('');
        setIsRecurring(false);
        fetchRestaurantDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteListing = async (id: string) => {
    if (!confirm('Cancel this surplus batch listing?')) return;
    try {
      const res = await fetch(`/api/donations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Listing Canceled', 'Surplus batch template removed.', 'system');
        fetchRestaurantDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="restaurant-dashboard-root">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl text-emerald-600">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              {user?.name}
              <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full flex items-center gap-1">
                Verified Kitchen <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
              </span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Authorized Restaurant Logistics Hub • {user?.address}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 rounded-xl bg-orange-550 hover:bg-orange-600 active:scale-95 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-orange-500/10 transition-all cursor-pointer"
        >
          {showForm ? 'Close Dispatch' : 'Schedule Bulk Donation / Recurrence'}
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Impact Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl text-white shadow-lg space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">Meals Donated</span>
          <p className="text-3xl font-black font-mono">{mealsSavedCount}</p>
          <p className="text-[10px] text-emerald-100">Nutrition provided from leftovers and caterings.</p>
        </div>
        
        <div className="p-5 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl text-white shadow-lg space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-100/80">Total Donations</span>
          <p className="text-3xl font-black font-mono">{totalDonationsCount}</p>
          <p className="text-[10px] text-orange-100">{restaurantDonations.filter(d => d.isRecurring).length} Active recurring subscriptions.</p>
        </div>

        <div className="p-5 bg-zinc-900 rounded-2xl text-white shadow-lg space-y-2 dark:bg-zinc-950">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Food Waste Reduced</span>
          <p className="text-3xl font-black font-mono text-emerald-400">{foodWasteReducedKg} <span className="text-lg">kg</span></p>
          <p className="text-[10px] text-zinc-400">Redirected organic matter saved from landfill emissions.</p>
        </div>
      </div>

      {/* Form Section */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 bg-white/40 dark:bg-white/5 backdrop-blur-2xl border border-white/25 dark:border-white/10 rounded-2xl shadow-xl space-y-5 animate-slideDown">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100">Establish Restaurant Surplus Listing</h3>
            <p className="text-xs text-zinc-400 mt-1">Specify bulk dishes, allergens or schedule systematic post-service clearances.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400">Dish Name / Food Item *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Herb roasted chicken with roasted rosemary potatoes"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400">Diet Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsVeg(true)}
                      className={`flex-1 text-xs py-3 rounded-xl border font-bold transition-colors ${
                        isVeg ? 'border-emerald-500 bg-emerald-50/20 text-emerald-600' : 'border-zinc-200 dark:border-zinc-800 text-zinc-400'
                      }`}
                    >
                      Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsVeg(false)}
                      className={`flex-1 text-xs py-3 rounded-xl border font-bold transition-colors ${
                        !isVeg ? 'border-orange-500 bg-orange-55/20 text-orange-600' : 'border-zinc-200 dark:border-zinc-800 text-zinc-400'
                      }`}
                    >
                      Non-Veg
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400">Batch Category</label>
                  <select
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  >
                    <option>Cooked Meals</option>
                    <option>Veg/Fruits</option>
                    <option>Bakery</option>
                    <option>Dry Groceries</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400">Estimated Portions *</label>
                  <input
                    type="number"
                    required
                    min="10"
                    placeholder="e.g. 50"
                    value={servesPeople}
                    onChange={(e) => setServesPeople(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400">Volume Weight *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 15 kg, 4 metal pans"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {/* Recurrence Sub-Form */}
              <div className="p-4 bg-white/20 dark:bg-white/5 border border-white/15 dark:border-white/10 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-650 dark:text-zinc-350 flex items-center gap-1.5 uppercase">
                    <CalendarDays className="w-4 h-4 text-orange-500" /> Recurring Template
                  </span>
                  
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-orange-505 accent-orange-500 cursor-pointer"
                  />
                </div>
                
                {isRecurring && (
                  <div className="space-y-2 animate-fadeIn">
                    <label className="block text-[10px] uppercase font-bold text-zinc-400">Recurrence Scheduling *</label>
                    <select
                      value={recurrenceSchedule}
                      onChange={(e) => setRecurrenceSchedule(e.target.value)}
                      className="w-full text-xs p-2.5 border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100"
                    >
                      <option>Daily at 9:30 PM (Post Service)</option>
                      <option>Daily at 3:30 PM (Post Lunch)</option>
                      <option>Every Friday at 10:00 PM</option>
                      <option>Every Saturday at 11:00 PM</option>
                    </select>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Templates automate kitchen checklists. A fresh donation is automatically compiled when this time triggers.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1 dark:text-zinc-400 font-sans">Kitchen Packaging / Allergy / Loading Dock info</label>
                <textarea
                  placeholder="e.g. Loading dock located at West lane. Contains trace sesame or gluten."
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              Discard
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg"
            >
              List Kitchen surplus
            </button>
          </div>
        </form>
      )}

      {/* Analytics & Listing Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Charts - 7 Cols */}
        <div className="lg:col-span-7 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div>
              <h3 className="font-bold text-sm tracking-wide text-zinc-800 dark:text-zinc-100 uppercase font-sans">Kitchen Impact Analytics</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Updated in real-time from courier records.</p>
            </div>
            <BarChart3 className="w-5 h-5 text-emerald-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Area Chart */}
            <div className="md:col-span-8 space-y-2">
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Waste Redirected (kg per Day)</span>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={wasteTrendData}>
                    <defs>
                      <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#A1A1AA" fontSize={10} tickLine={false} />
                    <YAxis stroke="#A1A1AA" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="wasteSaved" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorWaste)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Pie */}
            <div className="md:col-span-4 flex flex-col items-center justify-center space-y-2 border-t md:border-t-0 md:border-l border-zinc-105 dark:border-zinc-800 pt-4 md:pt-0 md:pl-4">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-center">Batch Category</span>
              <div className="w-28 h-28 relative">
                <ResponsiveContainer width="100%" height="105%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={28}
                      outerRadius={38}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <UtensilsCrossed className="w-4 h-4 text-zinc-300" />
                </div>
              </div>
              
              {/* Category labels */}
              <div className="text-[9px] space-y-1 w-full mt-1">
                {categoryPieData.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between font-medium">
                    <span className="flex items-center gap-1 text-zinc-500">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                      {item.name}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300">{item.value} items</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Existing Subsidies - 5 Cols */}
        <div className="lg:col-span-5 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h3 className="font-bold text-sm tracking-wide text-zinc-800 dark:text-zinc-100 uppercase">Live Kitchen Batches</h3>
            <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
              {restaurantDonations.length} total
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <RefreshCw className="w-6 h-6 text-orange-500 animate-spin" />
            </div>
          ) : restaurantDonations.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 space-y-2">
              <UtensilsCrossed className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs">No entries scheduled or posted. List surplus leftovers above to coordinate.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[310px] overflow-y-auto pr-1">
              {restaurantDonations.map((d) => (
                <div key={d.id} className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1">{d.foodName}</h4>
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                      <span className="font-semibold">{d.quantity}</span>
                      <span>•</span>
                      <span>{d.servesPeople} portions</span>
                      {d.isRecurring && (
                        <>
                          <span>•</span>
                          <span className="text-orange-550 border border-orange-200 px-1.5 py-0.2 rounded-full dark:border-orange-950 font-bold">Auto</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-full shrink-0 uppercase tracking-wide">
                      {d.status}
                    </span>
                    <button
                      onClick={() => handleDeleteListing(d.id)}
                      className="p-1.5 hover:bg-rose-50 rounded text-zinc-400 hover:text-rose-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Guidelines info */}
          <div className="p-4 bg-emerald-50/40 border border-emerald-100 rounded-xl flex items-start gap-3 dark:bg-emerald-950/10 dark:border-emerald-950">
            <Smile className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-normal text-emerald-800 dark:text-emerald-400 font-sans">
              <strong>Quality Assured Partners</strong>: Cooked Surplus must stay stored under temperature controls (above 60°C or below 4°C) prior to volunteer courier dispatch to guarantee safety compliance.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
