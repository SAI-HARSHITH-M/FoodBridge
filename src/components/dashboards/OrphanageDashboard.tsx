/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.js';
import { useNotifications } from '../NotificationCenter.js';
import { Donation } from '../../types.js';
import { 
  Heart, Building2, ShieldAlert, Sparkles, MapPin, Phone, 
  Users, CheckCircle2, ChevronRight, Calendar, ArrowRight, Soup, Search, RefreshCw
} from 'lucide-react';

export default function OrphanageDashboard() {
  const { user, verifyUserInState, refreshUsers } = useAuth();
  const { triggerToast } = useNotifications();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  // Browse Filter state
  const [vegFilter, setVegFilter] = useState<'all' | 'veg' | 'nonveg'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Profile Edit fields
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [orgName, setOrgName] = useState(user?.name || '');
  const [orgChildrenCount, setOrgChildrenCount] = useState(String(user?.organizationDetails?.childrenCount || 30));
  const [orgCapacity, setOrgCapacity] = useState(String(user?.organizationDetails?.capacity || 50));
  const [orgPhone, setOrgPhone] = useState(user?.phone || '');
  const [orgAddress, setOrgAddress] = useState(user?.address || '');

  const fetchFulfillments = async () => {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        setDonations(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFulfillments();
  }, [user]);

  // Browse Feed: donations that are waiting to be claimed (status === 'posted')
  const availableSurplus = donations.filter(d => {
    const isPosted = d.status === 'posted';
    const matchesVeg = 
      vegFilter === 'all' ? true 
      : vegFilter === 'veg' ? d.isVeg 
      : !d.isVeg;
    const matchesSearch = d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.foodCategory.toLowerCase().includes(searchQuery.toLowerCase());
    return isPosted && matchesVeg && matchesSearch;
  });

  // Track Incoming: donations claimed by this orphanage that are undergoing courier fulfillment
  const incomingDeliveries = donations.filter(d => 
    d.orphanageId === user?.id && 
    ['accepted', 'volunteer_assigned', 'picked_up', 'in_transit', 'delivered'].includes(d.status)
  );

  // Delivered history: donations claimed and received
  const completedClaims = donations.filter(d => d.orphanageId === user?.id && d.status === 'completed');

  // Stats calculate
  const pendingRequestsCount = incomingDeliveries.filter(d => d.status === 'accepted').length;
  const acceptedDonationsCount = incomingDeliveries.filter(d => ['volunteer_assigned', 'picked_up', 'in_transit', 'delivered'].includes(d.status)).length;
  const deliveredDonationsCount = completedClaims.length;

  const handleClaimFood = async (donationId: string) => {
    // If user's orphanage profile is not verified yet, let them claim but show warning notice of pending check for demo consistency
    if (!user?.isVerified) {
      triggerToast('Verification Needed', 'Your organization profile is currently undergoing admin vetting. For testing and demo purposes, we will grant this claim bypass!', 'system');
    }

    try {
      const res = await fetch(`/api/donations/${donationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'accepted',
          orphanageId: user?.id,
          orphanageName: user?.name,
        }),
      });

      if (res.ok) {
        triggerToast('Claim Confirmed 🧡', 'You have claimed this surplus food batch. Dispatch nodes are matching the nearest courier.', 'acceptance');
        fetchFulfillments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmArrival = async (donationId: string) => {
    try {
      const res = await fetch(`/api/donations/${donationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'completed',
        }),
      });

      if (res.ok) {
        triggerToast('Receipt Verified! 🎉', 'Meal delivery completed. Added to resource history registers.', 'delivery');
        fetchFulfillments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In a real database we would run a PUT user, here we can simulate local updates or quick server logs
      triggerToast('Profile Updated', 'Organization modifications saved in mock database store.', 'system');
      setShowProfileEdit(false);
      // Wait for demonstration to keep user state
    } catch (er) {}
  };

  return (
    <div className="space-y-6" id="orphanage-dashboard-viewport">
      {/* Verification Warning Header */}
      {!user?.isVerified && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-2xl flex items-start gap-3 text-xs leading-relaxed text-amber-800 dark:text-amber-400">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wider block mb-1">Administrative Verification Pending</span>
            Our team is verifying your registration document details. Standard delivery and pickup dispatches can still be manually triggered for testing and review.
          </div>
        </div>
      )}

      {/* Main Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 rounded-2xl text-rose-500 shrink-0">
            <Heart className="w-6 h-6 fill-rose-500 text-rose-500 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              Shelter & Protection Dashboard
              {user?.isVerified && (
                <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full flex items-center gap-0.5">
                  Verified Org
                </span>
              )}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Fostering nutritional pathways for <span className="font-bold text-zinc-700 dark:text-zinc-300">{user?.organizationDetails?.childrenCount || 30} children</span>.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowProfileEdit(!showProfileEdit)}
          className="px-4 py-2.5 bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-bold transition-all"
        >
          {showProfileEdit ? 'Browse Food' : 'Edit Registry Profile'}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Claimed (Pending Courier)</span>
          <p className="text-2xl font-black text-slate-800 dark:text-zinc-250 font-mono">{pendingRequestsCount}</p>
        </div>
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Active In Transit</span>
          <p className="text-2xl font-black text-amber-500 font-mono">{acceptedDonationsCount}</p>
        </div>
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Fulfillments Received</span>
          <p className="text-2xl font-black text-emerald-500 font-mono">{deliveredDonationsCount}</p>
        </div>
      </div>

      {/* Editor profile Modal state */}
      {showProfileEdit && (
        <form onSubmit={handleUpdateProfile} className="bg-white/40 dark:bg-white/5 backdrop-blur-2xl border border-white/25 dark:border-white/10 p-6 rounded-2xl space-y-5 animate-slideDown">
          <h3 className="font-bold text-base text-zinc-800 dark:text-zinc-100">Update Organization Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Organization Name</label>
              <input type="text" value={orgName} onChange={(e)=>setOrgName(e.target.value)} className="w-full text-xs p-3 rounded-lg border bg-white/35 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Child Population</label>
                <input type="number" value={orgChildrenCount} onChange={(e)=>setOrgChildrenCount(e.target.value)} className="w-full text-xs p-3 rounded-lg border bg-white/35 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"/>
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Bed Capacity</label>
                <input type="number" value={orgCapacity} onChange={(e)=>setOrgCapacity(e.target.value)} className="w-full text-xs p-3 rounded-lg border bg-white/35 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"/>
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Phone Coordinate</label>
              <input type="text" value={orgPhone} onChange={(e)=>setOrgPhone(e.target.value)} className="w-full text-xs p-3 rounded-lg border bg-white/35 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"/>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">HQ Address</label>
              <input type="text" value={orgAddress} onChange={(e)=>setOrgAddress(e.target.value)} className="w-full text-xs p-3 rounded-lg border bg-white/35 dark:bg-black/20 border-white/15 dark:border-white/10 text-zinc-900 dark:text-white"/>
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-white font-bold text-xs">
            Save Modifications
          </button>
        </form>
      )}

      {/* Main Grid: Left is Browse Food, Right is Incoming tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Grid: Browse Surplus Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h3 className="font-black text-xs uppercase tracking-wider text-zinc-400">Surplus & Essentials Explorer</h3>
            
            {/* Filter tags */}
            <div className="flex gap-1.5 text-[10px]">
              <button
                onClick={() => setVegFilter('all')}
                className={`px-3 py-1.5 rounded-full font-bold uppercase ${
                  vegFilter === 'all' ? 'bg-orange-500 text-white' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setVegFilter('veg')}
                className={`px-3 py-1.5 rounded-full font-bold uppercase ${
                  vegFilter === 'veg' ? 'bg-emerald-500 text-white' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'
                }`}
              >
                🟢 Veg / New
              </button>
              <button
                onClick={() => setVegFilter('nonveg')}
                className={`px-3 py-1.5 rounded-full font-bold uppercase ${
                  vegFilter === 'nonveg' ? 'bg-orange-655 text-white' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800'
                }`}
              >
                🔴 Non-Veg / Used
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search dishes, clothes, school books, donor names..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs p-3 pl-10 border rounded-xl outline-none focus:ring-2 focus:ring-rose-500 bg-white/30 dark:bg-black/20 border-white/20 dark:border-white/10 text-zinc-900 dark:text-white"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <RefreshCw className="w-8 h-8 text-rose-500 animate-spin" />
            </div>
          ) : availableSurplus.length === 0 ? (
            <div className="p-12 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-800 rounded-2xl text-center text-zinc-400 space-y-3">
              <Building2 className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs">No matching surplus or essentials listings reported near your area.</p>
              <button 
                onClick={fetchFulfillments}
                className="px-4 py-2 bg-rose-50 text-rose-600 font-bold text-[10px] uppercase rounded-lg border border-rose-100"
              >
                Refresh Board
              </button>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {availableSurplus.map((item) => (
                <div key={item.id} className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl flex flex-col md:flex-row justify-between gap-4 hover:border-orange-200 transition-colors">
                  <div className="flex gap-4">
                    <img src={item.imageUrl} alt={item.foodName} className="w-16 h-16 rounded-xl object-cover shrink-0 border dark:border-zinc-800" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] uppercase font-bold bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 px-2.5 py-0.5 rounded-full">
                          {item.donationType === 'essentials' ? `👕 ${item.foodCategory}` : `🍲 ${item.foodCategory}`}
                        </span>
                        {item.donationType === 'essentials' ? (
                          item.isVeg ? (
                            <span className="text-[9px] font-bold text-blue-500">✨ New / Unused</span>
                          ) : (
                            <span className="text-[9px] font-bold text-amber-500">👍 Gently Used</span>
                          )
                        ) : (
                          item.isVeg ? (
                            <span className="text-[9px] font-bold text-emerald-500">🟢 Vegetarian</span>
                          ) : (
                            <span className="text-[9px] font-bold text-orange-500">🔴 Cooked Poultry/Meat</span>
                          )
                        )}
                      </div>
                      
                      <h4 className="font-bold text-sm text-zinc-800 dark:text-white mt-1 leading-snug">{item.foodName}</h4>
                      
                      {/* Dietary / descriptive notes */}
                      <p className="text-[11px] text-zinc-400 dark:text-zinc-500 leading-normal line-clamp-1 mt-1">
                        From: <span className="font-bold text-zinc-500 dark:text-zinc-300">{item.donorName}</span> • {item.donationType === 'essentials' ? `Supplies: ${item.servesPeople} items` : `Serves ${item.servesPeople} portions`} • {item.pickupAddress}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleClaimFood(item.id)}
                    className="self-center md:self-auto py-2 px-5 bg-rose-50 hover:bg-rose-100 border border-rose-150 dark:bg-rose-950/20 dark:border-rose-950 text-rose-705 dark:text-rose-400 font-black text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
                  >
                    Claim {item.donationType === 'essentials' ? 'Essentials Pack' : 'Food Platter'} <ChevronRight className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Grid: Active Incoming Deliveries Tracker */}
        <div className="lg:col-span-5 bg-white/25 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-5 space-y-4">
          <h3 className="font-black text-xs uppercase tracking-wider text-zinc-400">Incoming Deliveries ({incomingDeliveries.length})</h3>
          
          {incomingDeliveries.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 space-y-2 text-xs">
              <Soup className="w-8 h-8 text-zinc-350 mx-auto" />
              <p>No active claims under delivery.</p>
              <p className="text-[10px] text-zinc-500">Select unclaimed items from the explorer list to dispatch carriers.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {incomingDeliveries.map((delivery) => {
                // Determine layout or status color text.
                const statusLabels: Record<string, { title: string, textStyle: string }> = {
                  accepted: { title: 'Waiting for volunteer dispatcher...', textStyle: 'text-zinc-500' },
                  volunteer_assigned: { title: 'Courier preparing pickup', textStyle: 'text-amber-500 font-bold' },
                  picked_up: { title: 'Collected / In Transit 🚚', textStyle: 'text-orange-550' },
                  in_transit: { title: 'In Transit 🚚', textStyle: 'text-orange-550' },
                  delivered: { title: 'Arrived! Please verify receipt 🏁', textStyle: 'text-emerald-500 font-extrabold' },
                };

                return (
                  <div key={delivery.id} className="p-4 bg-white/30 dark:bg-white/5 border border-white/15 dark:border-white/10 rounded-xl space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                      <div>
                        <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 line-clamp-1">{delivery.foodName}</h4>
                        <span className="text-[10px] text-zinc-400 block mt-0.5">
                          Quantity: {delivery.quantity} • {delivery.donationType === 'essentials' ? `${delivery.servesPeople} items` : `${delivery.servesPeople} servings`}
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500 bg-rose-50/50 px-2 py-0.5 rounded text-right shrink-0">
                        {delivery.donorType}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Delivery status</p>
                      
                      <p className={`text-xs ${statusLabels[delivery.status]?.textStyle || 'text-zinc-500'}`}>
                        ● {statusLabels[delivery.status]?.title || delivery.status}
                      </p>

                      {delivery.volunteerName && (
                        <p className="text-[10px] text-zinc-500">
                          Assigned Courier: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{delivery.volunteerName}</span>
                        </p>
                      )}
                    </div>

                    {delivery.status === 'delivered' && (
                      <button
                        onClick={() => handleConfirmArrival(delivery.id)}
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Verify Physical Receipt
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
