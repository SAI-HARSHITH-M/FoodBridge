/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.js';
import { useNotifications } from '../NotificationCenter.js';
import { Donation, DonationStatus } from '../../types.js';
import { 
  Plus, Calendar, Clock, MapPin, Phone, Trash2, Edit3, 
  Check, Play, ArrowRight, ShieldCheck, Soup, Apple, Croissant, 
  Package, Database, HeartHandshake, AlertCircle, RefreshCw,
  Shirt, BookOpen, Gift, Sparkles
} from 'lucide-react';

const PRESET_FOOD_IMAGES = [
  { name: 'Prepared Salads & Meals', url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600' },
  { name: 'Hearty Stew & Soups', url: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=600' },
  { name: 'Bread & Pastries', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600' },
  { name: 'Fresh Fruits & Greens', url: 'https://images.unsplash.com/photo-1610832958506-aa55336e6720?w=600' },
  { name: 'Canned & Dry Groceries', url: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600' },
];

const PRESET_ESSENTIALS_IMAGES = [
  { name: 'Warm Clothing & Jackets', url: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600' },
  { name: 'Books & School Supplies', url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600' },
  { name: 'Blankets and Bedding', url: 'https://images.unsplash.com/photo-1528938102132-4a9276b8e320?w=600' },
  { name: 'Hygiene & Toiletries', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600' },
  { name: 'Toys and Recreation', url: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600' },
];

export default function DonorDashboard() {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);

  // Form State
  const [donationType, setDonationType] = useState<'food' | 'essentials'>('food');
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState('Cooked Meals');
  const [isVeg, setIsVeg] = useState(true);
  const [quantity, setQuantity] = useState('');
  const [servesPeople, setServesPeople] = useState('10');
  const [prepTime, setPrepTime] = useState('');
  const [hoursToExpiry, setHoursToExpiry] = useState('6');
  const [pickupAddress, setPickupAddress] = useState(user?.address || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [imageUrl, setImageUrl] = useState(PRESET_FOOD_IMAGES[0].url);
  const [notes, setNotes] = useState('');

  const handleDonationTypeChange = (type: 'food' | 'essentials') => {
    setDonationType(type);
    if (type === 'food') {
      setFoodCategory('Cooked Meals');
      setImageUrl(PRESET_FOOD_IMAGES[0].url);
    } else {
      setFoodCategory('Clothing');
      setImageUrl(PRESET_ESSENTIALS_IMAGES[0].url);
    }
  };

  // Timeline Tracker focus state
  const [activeDonationTracker, setActiveDonationTracker] = useState<Donation | null>(null);

  const fetchDonations = async () => {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        const data = await res.json();
        // Filter donations belonging to this donor
        const filtered = data.filter((d: Donation) => d.donorId === user?.id);
        setDonations(filtered);
        if (filtered.length > 0 && !activeDonationTracker) {
          setActiveDonationTracker(filtered[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, [user]);

  const resetForm = () => {
    setDonationType('food');
    setFoodName('');
    setFoodCategory('Cooked Meals');
    setIsVeg(true);
    setQuantity('');
    setServesPeople('10');
    setPrepTime('');
    setHoursToExpiry('6');
    setPickupAddress(user?.address || '');
    setPhoneNumber(user?.phone || '');
    setImageUrl(PRESET_FOOD_IMAGES[0].url);
    setNotes('');
    setEditingDonation(null);
  };

  const handleCreateDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !quantity || !servesPeople || !pickupAddress || !phoneNumber) {
      triggerToast('Validation Error', 'Please fill in all required fields.', 'system');
      return;
    }

    const calculatedExpiry = new Date(Date.now() + Number(hoursToExpiry) * 3600 * 1000).toISOString();
    const calculatedPrep = prepTime ? new Date(prepTime).toISOString() : new Date().toISOString();

    const payload = {
      foodName,
      foodCategory,
      isVeg,
      quantity,
      servesPeople: Number(servesPeople),
      prepTime: calculatedPrep,
      expiryTime: calculatedExpiry,
      pickupAddress,
      phoneNumber,
      imageUrl,
      notes,
      donorId: user?.id,
      donorName: user?.name,
      donorType: user?.role === 'restaurant' ? 'restaurant' : 'individual',
      donationType,
    };

    try {
      const endpoint = editingDonation ? `/api/donations/${editingDonation.id}` : '/api/donations';
      const method = editingDonation ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const isEssentials = donationType === 'essentials';
        triggerToast(
          editingDonation ? 'Donation Modified' : isEssentials ? 'Listing Live! 👕' : 'Listing Live! 🍲',
          editingDonation 
            ? 'Your donation listing has been updated successfully.'
            : isEssentials
            ? 'Essential items uploaded successfully! Local orphanages are being notified.'
            : 'Surplus food details uploaded successfully. Nearest orphanages are being scanned.',
          'creation'
        );
        setShowAddForm(false);
        resetForm();
        fetchDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDonation = async (id: string) => {
    if (!confirm('Are you sure you want to retract this donation listing? This action cannot be reversed.')) return;
    try {
      const res = await fetch(`/api/donations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Donation Removed', 'The donation listing has been deleted.', 'system');
        fetchDonations();
        if (activeDonationTracker?.id === id) {
          setActiveDonationTracker(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSelect = (d: Donation) => {
    setEditingDonation(d);
    setDonationType(d.donationType || 'food');
    setFoodName(d.foodName);
    setFoodCategory(d.foodCategory);
    setIsVeg(d.isVeg);
    setQuantity(d.quantity);
    setServesPeople(String(d.servesPeople));
    setPickupAddress(d.pickupAddress);
    setPhoneNumber(d.phoneNumber);
    setImageUrl(d.imageUrl);
    setNotes(d.notes || '');
    
    // expiry offset calc
    const offsetHrs = Math.round((new Date(d.expiryTime).getTime() - Date.now()) / 3600000);
    setHoursToExpiry(offsetHrs > 0 ? String(offsetHrs) : '6');
    
    setShowAddForm(true);
  };

  // Status timeline generator
  const renderTimeline = (donation: Donation) => {
    const statuses: { label: DonationStatus; title: string; desc: string; order: number }[] = [
      { label: 'posted', title: 'Donation Posted', desc: 'Food listing registered & waiting for claim.', order: 1 },
      { label: 'accepted', title: 'Claimed', desc: `Requested by ${donation.orphanageName || 'an Orphanage'}.`, order: 2 },
      { label: 'volunteer_assigned', title: 'Courier Dispatched', desc: `Volunteer ${donation.volunteerName || 'courier'} assigned.`, order: 3 },
      { label: 'picked_up', title: 'Food Collected', desc: 'Secure temperature verified & loaded.', order: 4 },
      { label: 'in_transit', title: 'In Transit', desc: 'Courier heading to the coordinates.', order: 5 },
      { label: 'delivered', title: 'Delivered', desc: 'Food reached destination. Awaiting receipt verification.', order: 6 },
      { label: 'completed', title: 'Journey Completed 🍽️', desc: 'Fulfillment confirmed! Meals served successfully.', order: 7 },
    ];

    const currentStatus = donation.status;
    if (currentStatus === 'expired') {
      return (
        <div className="p-5 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-rose-500 shrink-0" />
          <div>
            <h4 className="font-semibold text-rose-800 dark:text-rose-300">Listing Expired</h4>
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">This surplus food listing exceeded its safe edible shelf-life before delivery took place. Thank you for listing - we encourage uploading soon-to-be-surplus items early!</p>
          </div>
        </div>
      );
    }

    const getCurrentOrder = () => {
      const match = statuses.find(s => s.label === currentStatus);
      return match ? match.order : 1;
    };

    const activeOrder = getCurrentOrder();

    return (
      <div className="space-y-6 mt-4">
        {statuses.map((step, idx) => {
          const isDone = step.order < activeOrder || currentStatus === 'completed';
          const isCurrent = step.order === activeOrder && currentStatus !== 'completed';
          
          return (
            <div key={step.label} className="flex gap-4 relative">
              {idx !== statuses.length - 1 && (
                <div className={`absolute left-4 top-8 bottom-0 w-0.5 -ml-[1px] ${
                  isDone ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'
                }`} />
              )}
              
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 shrink-0 transition-colors ${
                isDone 
                  ? 'bg-emerald-500 border-emerald-500 text-white' 
                  : isCurrent 
                  ? 'bg-orange-500 border-orange-500 text-white animate-pulse' 
                  : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-400'
              }`}>
                {isDone ? <Check className="w-4 h-4" /> : <span className="text-xs font-semibold">{step.order}</span>}
              </div>

              <div className="pb-4">
                <h4 className={`text-sm font-semibold ${isCurrent ? 'text-orange-600 dark:text-orange-400 font-bold' : isDone ? 'text-zinc-800 dark:text-zinc-200' : 'text-zinc-400'}`}>
                  {step.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                  {step.desc}
                </p>
                {isCurrent && (
                  <span className="inline-block mt-2 px-2.5 py-0.5 bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300 rounded-full text-[10px] font-medium uppercase tracking-wider">
                    Current Stage
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6 relative" id="donor-dashboard-viewport">
      {/* Quick Action Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans text-zinc-900 dark:text-white flex items-center gap-2">
            Surplus & Essentials Partner Workspace
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-0.5">
            List fresh extra ingredients, prepared bulk platters, clothing, coats, reading books, study supplies, or household extras to support local orphanages.
          </p>
        </div>
        
        <button
          onClick={() => { setShowAddForm(!showAddForm); if (showAddForm) resetForm(); }}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer shadow-emerald-500/10 shrink-0"
        >
          {showAddForm ? 'Cancel Listing' : 'List Surplus / Essentials'}
          {showAddForm ? <Clock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {/* Add / Edit Listing Form */}
      {showAddForm && (
        <form onSubmit={handleCreateDonation} className="bg-white/40 dark:bg-white/5 backdrop-blur-2xl border border-white/25 dark:border-white/10 rounded-2xl p-6 shadow-xl space-y-6 animate-fadeIn">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-100">
                {editingDonation ? 'Edit Donation Details' : 'New Donation Listing Form'}
              </h3>
              <p className="text-zinc-400 text-xs mt-1">Please provide accurate description details and select an appropriate item category below.</p>
            </div>

            {/* Donation Type Selection Tabs */}
            {!editingDonation && (
              <div className="flex gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-xl w-full md:w-80">
                <button
                  type="button"
                  onClick={() => handleDonationTypeChange('food')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${donationType === 'food' ? 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                >
                  <Soup className="w-3.5 h-3.5 text-emerald-500" /> Surplus Food
                </button>
                <button
                  type="button"
                  onClick={() => handleDonationTypeChange('essentials')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${donationType === 'essentials' ? 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                >
                  <Shirt className="w-3.5 h-3.5 text-rose-500" /> Essentials / Clothes
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Col */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  {donationType === 'food' ? 'Food Title / Name *' : 'Essentials Title / Item Name *'}
                </label>
                <input
                  type="text"
                  placeholder={donationType === 'food' ? 'e.g. Vegetarian Fried Rice Platter, Premium Sourdough Boules' : 'e.g. Warm Winter Clothing Set, Primary School Storybooks Pack'}
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Category *</label>
                  {donationType === 'food' ? (
                    <select
                      value={foodCategory}
                      onChange={(e) => setFoodCategory(e.target.value)}
                      className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                    >
                      <option>Cooked Meals</option>
                      <option>Veg/Fruits</option>
                      <option>Bakery</option>
                      <option>Dry Groceries</option>
                      <option>Packaged Foods</option>
                    </select>
                  ) : (
                    <select
                      value={foodCategory}
                      onChange={(e) => setFoodCategory(e.target.value)}
                      className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                    >
                      <option>Clothing</option>
                      <option>Books & School Supplies</option>
                      <option>Bedding & Blankets</option>
                      <option>Hygiene & Toiletries</option>
                      <option>Toys & Recreation</option>
                      <option>Household Items</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    {donationType === 'food' ? 'Diet Type *' : 'Item Condition *'}
                  </label>
                  {donationType === 'food' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsVeg(true)}
                        className={`flex-1 text-xs py-3 border rounded-xl font-medium transition-colors ${
                          isVeg 
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                        }`}
                      >
                        🟢 100% Veg
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsVeg(false)}
                        className={`flex-1 text-xs py-3 border rounded-xl font-medium transition-colors ${
                          !isVeg 
                            ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                        }`}
                      >
                        🔴 Non-Veg
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsVeg(true)}
                        className={`flex-1 text-xs py-3 border rounded-xl font-medium transition-colors ${
                          isVeg 
                            ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                        }`}
                      >
                        ✨ New / Unused
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsVeg(false)}
                        className={`flex-1 text-xs py-3 border rounded-xl font-medium transition-colors ${
                          !isVeg 
                            ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400' 
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                        }`}
                      >
                        👍 Gently Used
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 font-sans">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    {donationType === 'food' ? 'Quantity / Portion Count *' : 'Quantity / Box Count *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={donationType === 'food' ? 'e.g. 5 kg, 3 large trays' : 'e.g. 15 sweaters, 2 medium boxes'}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    {donationType === 'food' ? 'Feeds How Many People? *' : 'Estimated Beneficiary Count? *'}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={servesPeople}
                    onChange={(e) => setServesPeople(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 font-sans">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    {donationType === 'food' ? 'Preparation Time' : 'Packing Date'}
                  </label>
                  <input
                    type="datetime-local"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                    {donationType === 'food' ? 'Expires in (Hours) *' : 'Availability Outlook *'}
                  </label>
                  {donationType === 'food' ? (
                    <select
                      value={hoursToExpiry}
                      onChange={(e) => setHoursToExpiry(e.target.value)}
                      className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                    >
                      <option value="2">2 Hours (Very Urgent)</option>
                      <option value="4">4 Hours (Urgent)</option>
                      <option value="6">6 Hours (Standard cooked)</option>
                      <option value="12">12 Hours (Half-day shelf)</option>
                      <option value="24">24 Hours (Full day)</option>
                      <option value="48">48 Hours (Long-life/Dry)</option>
                    </select>
                  ) : (
                    <select
                      value={hoursToExpiry}
                      onChange={(e) => setHoursToExpiry(e.target.value)}
                      className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                    >
                      <option value="720">30 Days (Standard Shelf)</option>
                      <option value="1440">60 Days (Extended)</option>
                      <option value="168">7 Days (Short Term)</option>
                    </select>
                  )}
                </div>
              </div>
            </div>

            {/* Right Col */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Pickup Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full text-sm p-3 pl-9 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Contact Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full text-sm p-3 pl-9 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  {donationType === 'food' ? 'Choose Food Illustration / Photo *' : 'Choose Essentials Illustration / Photo *'}
                </label>
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {(donationType === 'food' ? PRESET_FOOD_IMAGES : PRESET_ESSENTIALS_IMAGES).map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        imageUrl === preset.url ? 'border-emerald-500 ring-2 ring-emerald-500/20 scale-95' : 'border-white/10 dark:border-white/10'
                      }`}
                      title={preset.name}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  placeholder="Or paste custom image URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full text-xs p-3.5 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                  {donationType === 'food' ? 'Dietary Notes / Allergy warnings / Package instructions' : 'Packaging / Size details / Special requests'}
                </label>
                <textarea
                  placeholder={donationType === 'food' ? 'e.g. Contains nuts, pack handles carefully, keep refrigerated' : 'e.g. Mix of kids jackets size S to L, packed in waterproof box, books are ready to read'}
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-sm p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => { setShowAddForm(false); resetForm(); }}
              className="px-4 py-2 text-sm text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
            >
              Discard
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm bg-emerald-500 hover:bg-emerald-600 rounded-xl text-white font-medium"
            >
              {editingDonation ? 'Update Details' : 'Publish Donation Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Main Content Layout */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-zinc-400 text-xs">Accessing list histories...</p>
        </div>
      ) : donations.length === 0 ? (
        <div className="bg-white/20 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4 animate-fadeIn">
          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mx-auto">
            <Soup className="w-8 h-8 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">No active surplus listings</h3>
            <p className="text-sm mt-1 text-zinc-500 dark:text-zinc-400 px-4">
              Your listings help clear waste and deliver nutritional support. List extra food or schedule catering overflows above to initiate contact.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs active:scale-95 transition-all w-fit cursor-pointer mx-auto"
          >
            Create Your First Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Grid: Listings Feed */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-bold font-sans text-sm tracking-wide text-zinc-500 uppercase">
              Existing Listings ({donations.length})
            </h3>
            
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
              {donations.map((d) => {
                const isSelected = activeDonationTracker?.id === d.id;
                
                // Color badges depending on status
                const statusColors: Record<DonationStatus, string> = {
                  posted: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                  accepted: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400',
                  volunteer_assigned: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
                  picked_up: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400',
                  in_transit: 'bg-orange-50 text-orange-750 dark:bg-orange-950/40 dark:text-orange-400',
                  delivered: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400',
                  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
                  expired: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
                };

                return (
                  <div
                    key={d.id}
                    onClick={() => setActiveDonationTracker(d)}
                    className={`p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border rounded-2xl flex items-center gap-4 transition-all hover:border-emerald-200 dark:hover:border-emerald-900 cursor-pointer ${
                      isSelected 
                        ? 'border-emerald-500 ring-2 ring-emerald-500/10' 
                        : 'border-white/20 dark:border-white/10'
                    }`}
                  >
                    <img
                      src={d.imageUrl}
                      alt={d.foodName}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${statusColors[d.status]}`}>
                          {d.status.replace('_', ' ')}
                        </span>
                        {d.donationType === 'essentials' ? (
                          <span className="text-[10px] bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                            👕 ESSENTIALS
                          </span>
                        ) : (
                          <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                            🍲 FOOD
                          </span>
                        )}
                        {d.donationType === 'essentials' ? (
                          d.isVeg ? (
                            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold">✨ NEW</span>
                          ) : (
                            <span className="text-[10px] bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-semibold">👍 Gently Used</span>
                          )
                        ) : (
                          d.isVeg ? (
                            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">VEG</span>
                          ) : (
                            <span className="text-[10px] bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-bold">NON-VEG</span>
                          )
                        )}
                      </div>
                      
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white truncate mt-1">
                        {d.foodName}
                      </h4>
                      
                      <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Package className="w-3.5 h-3.5" /> {d.quantity}
                        </span>
                        <span>•</span>
                        <span>
                          {d.donationType === 'essentials' ? `Beneficiaries: ${d.servesPeople}` : `Serves ${d.servesPeople}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleEditSelect(d)}
                        disabled={d.status !== 'posted'}
                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 disabled:opacity-30 disabled:pointer-events-none rounded-lg transition-colors"
                        title="Edit Details"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDonation(d.id)}
                        disabled={['picked_up', 'in_transit', 'delivered', 'completed'].includes(d.status)}
                        className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-zinc-400 hover:text-rose-500 disabled:opacity-20 disabled:pointer-events-none rounded-lg transition-colors"
                        title="Delete Listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Grid: Step Timeline Tracker details */}
          <div className="lg:col-span-5 bg-white/25 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-5 md:p-6 space-y-6">
            {activeDonationTracker ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-400 select-none uppercase">Live Tracking Panel</span>
                    <button 
                      onClick={fetchDonations}
                      className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 rounded-full transition-colors"
                      title="Sync Tracker"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  <img
                    src={activeDonationTracker.imageUrl}
                    alt={activeDonationTracker.foodName}
                    className="w-full h-40 object-cover rounded-xl shadow-inner border border-zinc-200 dark:border-zinc-800"
                  />
                  
                  <div>
                    <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100">{activeDonationTracker.foodName}</h3>
                    <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-400 font-sans leading-relaxed">
                      {activeDonationTracker.notes || 'No custom packaging notes entered.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs border-y border-zinc-150 dark:border-zinc-800 py-3 mt-3">
                    <div className="space-y-1">
                      <span className="text-zinc-400">
                        {activeDonationTracker.donationType === 'essentials' ? 'Beneficiaries Helped' : 'Total Servings'}
                      </span>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {activeDonationTracker.servesPeople} {activeDonationTracker.donationType === 'essentials' ? 'items / people' : 'portions'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-zinc-400">
                        {activeDonationTracker.donationType === 'essentials' ? 'Available Until' : 'Expiry Outlook'}
                      </span>
                      <p className="font-semibold text-orange-600 dark:text-orange-400">
                        {activeDonationTracker.donationType === 'essentials'
                          ? new Date(activeDonationTracker.expiryTime).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                          : new Date(activeDonationTracker.expiryTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold font-sans text-zinc-400 uppercase tracking-widest mb-4">Journey Timeline</h4>
                  {renderTimeline(activeDonationTracker)}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-zinc-400 space-y-2">
                <AlertCircle className="w-8 h-8 text-zinc-300 mx-auto" />
                <p className="text-xs">Select a listing card on the left to review active tracking stages.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
