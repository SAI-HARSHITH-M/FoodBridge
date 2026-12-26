/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.js';
import { useNotifications } from '../NotificationCenter.js';
import { Donation, DonationStatus } from '../../types.js';
import { 
  Bike, Check, MapPin, Navigation, Phone, Sparkles, Clock, 
  Hourglass, Heart, Truck, RefreshCw, Layers, ClipboardList, CheckCircle,
  Shirt, Soup
} from 'lucide-react';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const { triggerToast } = useNotifications();
  const [allDonations, setAllDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllDonations = async () => {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        const data = await res.json();
        setAllDonations(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDonations();
  }, [user]);

  // Filters
  // 1. Available tasks: status === 'accepted' (meaning orphans claimed food but no volunteer exists!)
  const availableTasks = allDonations.filter(d => d.status === 'accepted');
  
  // 2. Active tasks chosen by this volunteer
  const activeTasks = allDonations.filter(d => 
    d.volunteerId === user?.id && 
    ['volunteer_assigned', 'picked_up', 'in_transit', 'delivered'].includes(d.status)
  );

  // 3. Completed tasks by this volunteer
  const completedTasks = allDonations.filter(d => d.volunteerId === user?.id && d.status === 'completed');

  // Compute stats
  const completedCount = completedTasks.length + (user?.volunteerDetails?.completedDeliveriesCount || 0);
  const volunteerHours = completedCount * 1.5 + (user?.volunteerDetails?.volunteerHours || 0); // approx 1.5 hr per task
  const peopleHelped = completedTasks.reduce((acc, d) => acc + (d.servesPeople || 0), 0);

  const handleAcceptTask = async (donationId: string) => {
    if (activeTasks.length >= 2) {
      triggerToast('Max Active Jobs', 'You have reached the safety threshold for simultaneous deliveries (2 active jobs). Complete a transit first!', 'system');
      return;
    }

    try {
      const res = await fetch(`/api/donations/${donationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'volunteer_assigned',
          volunteerId: user?.id,
          volunteerName: user?.name,
        }),
      });

      if (res.ok) {
        triggerToast('Request Accepted 🚲', 'You have been dispatched to pick up physical donations. Scan details on your active panel.', 'assignment');
        fetchAllDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (donationId: string, nextStatus: DonationStatus) => {
    try {
      const res = await fetch(`/api/donations/${donationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        let title = 'Fulfillment Status';
        let detail = 'Update registered.';
        if (nextStatus === 'picked_up') {
          title = 'Pickup Registered 📦';
          detail = 'Insulated temperature and sanitisation requirements confirmed.';
        } else if (nextStatus === 'delivered') {
          title = 'Handover Completed! 🏁';
          detail = 'Surplus food delivered to the registry. Awaiting shelter confirmation.';
        } else if (nextStatus === 'completed') {
          title = 'Completed! 🏆';
          detail = 'Meals complete! Thank you for your service hours!';
        }

        triggerToast(title, detail, 'delivery');
        fetchAllDonations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="volunteer-dashboard-viewport">
      {/* Bio Top Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-2xl text-orange-600">
            <Bike className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              Welcome Back, {user?.name}!
              <span className="text-xs font-semibold px-2 py-0.5 bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-350 rounded-full flex items-center gap-1">
                Active Courier
              </span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Vehicle Class: <span className="font-bold uppercase text-zinc-700 dark:text-zinc-300">{user?.volunteerDetails?.vehicleType || 'Bike'}</span> • {user?.phone}
            </p>
          </div>
        </div>

        <button 
          onClick={fetchAllDonations}
          className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl text-zinc-700 dark:text-zinc-200 font-semibold text-xs transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Sync Live Feed
        </button>
      </div>

      {/* Volunteer Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Hours Registered</span>
          <p className="text-2xl font-black text-emerald-500 font-mono">{volunteerHours.toFixed(1)} <span className="text-xs">h</span></p>
        </div>
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Deliveries Completed</span>
          <p className="text-2xl font-black text-zinc-855 dark:text-zinc-200 font-mono">{completedCount}</p>
        </div>
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">People Helped</span>
          <p className="text-2xl font-black text-orange-500 font-mono">{peopleHelped}</p>
        </div>
        <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center space-y-1 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Performance Status</span>
          <p className="text-sm font-semibold text-emerald-500 flex items-center justify-center gap-1 pt-1">
            <Sparkles className="w-3.5 h-3.5" /> Golden Tier
          </p>
        </div>
      </div>

      {/* Main Task Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: ACTIVE assignments */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-widest text-zinc-400 flex items-center gap-1.5 leading-none">
            <ClipboardList className="w-4 h-4 text-orange-500" /> Active Transits ({activeTasks.length})
          </h3>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <RefreshCw className="w-6 h-6 text-orange-500 animate-spin" />
            </div>
          ) : activeTasks.length === 0 ? (
            <div className="p-8 bg-zinc-50 dark:bg-zinc-900/50 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-center text-zinc-400 space-y-2">
              <Hourglass className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs">No active transits assigned. Look for available pickup calls on the right to start.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeTasks.map((task) => (
                <div key={task.id} className="p-5 bg-white/33 dark:bg-white/5 backdrop-blur-md border-2 border-emerald-500/30 rounded-2xl shadow-md space-y-4">
                  <div className="flex items-start justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                    <div>
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full select-none ${
                        task.donationType === 'essentials' 
                          ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400' 
                          : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {task.donationType === 'essentials' ? 'Active Transit • Essentials' : 'Active Transit • Food'}
                      </span>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white mt-1.5">{task.foodName}</h4>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {task.donationType === 'essentials' 
                          ? `Qty: ${task.quantity} • Beneficiaries Help: ${task.servesPeople} • Condition: ${task.isVeg ? 'New' : 'Gently Used'}`
                          : `Qty: ${task.quantity} • Servings: ${task.servesPeople} portions • Type: ${task.isVeg ? 'Veg' : 'Non-Veg'}`}
                      </p>
                    </div>
                    <img src={task.imageUrl} alt={task.foodName} className="w-12 h-12 object-cover rounded-xl" />
                  </div>

                  {/* Locations Detail */}
                  <div className="space-y-3 text-xs">
                    {/* Source Pickup */}
                    <div className="flex gap-2.5">
                      <div className="flex flex-col items-center">
                        <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                        <div className="w-0.5 flex-1 bg-zinc-200 dark:bg-zinc-800 my-1" />
                      </div>
                      <div>
                        <span className="text-[9px] uppercase font-bold text-zinc-400 block tracking-wider">
                          {task.donorType === 'restaurant' ? 'Verified Kitchen / Bistro' : 'Surplus & Essentials Partner'}
                        </span>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200">{task.donorName}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">{task.pickupAddress}</p>
                        <p className="text-[10px] text-orange-500 font-medium mt-1 leading-none">{task.phoneNumber}</p>
                      </div>
                    </div>

                    {/* Target shelter */}
                    <div className="flex gap-2.5">
                      <Navigation className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <span className="text-[9px] uppercase font-bold text-zinc-400 block tracking-wider">Destination Orphanage</span>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200">{task.orphanageName || 'Orphanage / NGO'}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">Contact coordinates listed upon physical confirmation.</p>
                      </div>
                    </div>
                  </div>

                  {/* Transit Control buttons */}
                  <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3">
                    {task.status === 'volunteer_assigned' && (
                      <button
                        onClick={() => handleUpdateStatus(task.id, 'picked_up')}
                        className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Truck className="w-4 h-4" /> Declare Food Collected / Picked Up
                      </button>
                    )}
                    {(task.status === 'picked_up' || task.status === 'in_transit') && (
                      <button
                        onClick={() => handleUpdateStatus(task.id, 'delivered')}
                        className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Declare Delivered / Handed over
                      </button>
                    )}
                    {task.status === 'delivered' && (
                      <div className="p-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 rounded-xl text-center">
                        <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Transit Completed • Pending Shelter Receipt
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: AVAILABLE jobs */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-widest text-zinc-400 flex items-center gap-1.5 leading-none">
            <Layers className="w-4 h-4 text-emerald-500" /> Available Dispatch Calls ({availableTasks.length})
          </h3>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <RefreshCw className="w-6 h-6 text-orange-500 animate-spin" />
            </div>
          ) : availableTasks.length === 0 ? (
            <div className="p-12 bg-white/20 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl text-center text-zinc-400 space-y-3">
              <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="font-bold text-zinc-700 dark:text-zinc-300 text-sm">All surplus logs managed!</p>
                <p className="text-xs text-zinc-400 px-6 mt-1 leading-normal">
                  Our donors and courier nodes are working fast. New surplus notices will poll dynamically. Check back in a few minutes.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableTasks.map((t) => (
                <div key={t.id} className="bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 p-4 rounded-2xl space-y-3 flex flex-col justify-between hover:border-orange-200 transition-colors">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img src={t.imageUrl} alt={t.foodName} className="w-10 h-10 object-cover rounded-xl" />
                      <div>
                        <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 line-clamp-1 leading-tight">{t.foodName}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className={`text-[8.5px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                            t.donationType === 'essentials' 
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' 
                              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-450'
                          }`}>
                            {t.donationType === 'essentials' ? '👕 Essentials' : '🍲 Food'}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-bold uppercase">{t.foodCategory}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] space-y-1.5 border-t border-zinc-100 dark:border-zinc-800 pt-2.5">
                      <div className="flex items-start justify-between text-[10px] text-zinc-400 pb-1">
                        <span>Quantity: <strong className="text-zinc-650 dark:text-zinc-300">{t.quantity}</strong></span>
                        <span>
                          {t.donationType === 'essentials' ? `Beneficiaries helped: ${t.servesPeople}` : `Serves: ${t.servesPeople} portions`}
                        </span>
                      </div>

                      <div className="flex items-start gap-1 pt-1 border-t border-zinc-100/50 dark:border-zinc-800/50">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-zinc-700 dark:text-zinc-350">{t.donorName}</p>
                          <p className="text-[10px] text-zinc-400 line-clamp-1">{t.pickupAddress}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-1">
                        <Navigation className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-zinc-700 dark:text-zinc-350">{t.orphanageName || 'Orphanage'}</p>
                          <p className="text-[10px] text-zinc-400">Request matched</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAcceptTask(t.id)}
                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-55 border border-emerald-250 dark:bg-emerald-950/20 dark:border-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                  >
                    Accept Dispatch Job
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
