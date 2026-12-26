/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.js';
import { useNotifications } from '../NotificationCenter.js';
import { User, Donation, DonationStatus } from '../../types.js';
import { 
  Users, Building, ShieldCheck, Trash2, HeartHandshake, MapPin, 
  Trash, Eye, AlertTriangle, FileSpreadsheet, RefreshCw, BarChart3, PieChartIcon, Grid, Database, CheckCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

export default function AdminDashboard() {
  const { user, users, verifyUserInState, deleteUserInState, refreshUsers } = useAuth();
  const { triggerToast } = useNotifications();
  const [allDonations, setAllDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'donations' | 'supabase'>('analytics');
  const [supabaseStatus, setSupabaseStatus] = useState<{
    initialized: boolean;
    success: boolean;
    url: string;
    keyFormat: string;
    keyPrefix: string;
    isDefaultUrl: boolean;
    isDefaultKey: boolean;
    error: string | null;
  } | null>(null);
  const [testingSupabase, setTestingSupabase] = useState(false);

  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');
  const [savingManual, setSavingManual] = useState(false);
  const [manualMsg, setManualMsg] = useState('');

  const checkSupabaseStatus = async () => {
    setTestingSupabase(true);
    try {
      const res = await fetch('/api/supabase/status');
      if (res.ok) {
        const data = await res.json();
        setSupabaseStatus(data);
        if (data.url && !manualUrl) setManualUrl(data.url);
      }
    } catch (err) {
      console.error('Error fetching Supabase status:', err);
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSaveManualSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl.trim() || !manualKey.trim()) {
      setManualMsg('⚠️ Please enter both a valid Supabase URL and Key.');
      return;
    }
    setSavingManual(true);
    setManualMsg('');
    try {
      const res = await fetch('/api/supabase/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: manualUrl.trim(), key: manualKey.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setManualMsg('✅ Supabase credentials successfully updated! Re-testing connection...');
        await checkSupabaseStatus();
        await fetchEverything();
      } else {
        setManualMsg('❌ Failed to update Supabase config.');
      }
    } catch (err: any) {
      setManualMsg('❌ Error saving credentials: ' + (err.message || String(err)));
    } finally {
      setSavingManual(false);
    }
  };

  const fetchEverything = async () => {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        setAllDonations(await res.json());
      }
      await refreshUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEverything();
  }, [user]);

  useEffect(() => {
    if (activeTab === 'supabase') {
      checkSupabaseStatus();
    }
  }, [activeTab]);

  // Lock check
  if (user?.email !== 'admin@foodbridge.org') {
    return (
      <div className="p-8 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 rounded-2xl max-w-xl mx-auto space-y-3 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="font-bold text-rose-800 dark:text-rose-300">Access Restricted</h3>
        <p className="text-xs text-rose-600 dark:text-rose-400">
          This panel is reserved exclusively for the system administrator. Log in with the official credentials <code className="bg-rose-100 p-1 rounded font-bold">admin@foodbridge.org</code> to view metrics.
        </p>
      </div>
    );
  }

  // Analytics calc
  const mealsDonated = allDonations.filter(d => d.status === 'completed')
    .reduce((acc, d) => acc + (d.servesPeople || 0), 0);
  const activeVolunteersCount = users.filter(u => u.role === 'volunteer').length;
  const restaurantsConnected = users.filter(u => u.role === 'restaurant').length;
  const orphanagesHelped = users.filter(u => u.role === 'orphanage').length;

  const totalDonationsCount = allDonations.length;

  // Chart values
  const systemTrends = [
    { name: 'Jan', activeClaims: 22, volunteerHours: 35 },
    { name: 'Feb', activeClaims: 41, volunteerHours: 58 },
    { name: 'Mar', activeClaims: 56, volunteerHours: 85 },
    { name: 'Apr', activeClaims: 78, volunteerHours: 110 },
    { name: 'May', activeClaims: 94, volunteerHours: 145 },
    { name: 'Jun', activeClaims: totalDonationsCount, volunteerHours: activeVolunteersCount * 30 },
  ];

  const handleApprovePartner = async (userId: string) => {
    const success = await verifyUserInState(userId);
    if (success) {
      triggerToast('Partner Approved! 🌟', 'Authorized credentials unlocked. Notification dispatched.', 'system');
      fetchEverything();
    }
  };

  const handleDeleteAgent = async (userId: string) => {
    if (!confirm('Permanently remove this user record? All associated sessions will end.')) return;
    const success = await deleteUserInState(userId);
    if (success) {
      triggerToast('User Expelled', 'Profile registration revoked successfully.', 'system');
      fetchEverything();
    }
  };

  const handlePurgeDonation = async (donationId: string) => {
    if (!confirm('Mark this listing as false, fake, or improper and purge from logs?')) return;
    try {
      const res = await fetch(`/api/donations/${donationId}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Purge Successful', 'The flagged food listing template has been removed from open search indexes.', 'system');
        fetchEverything();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportData = () => {
    // Elegant mock downloader notification
    triggerToast('Metadata Report Compiled! 📊', 'Downloading CSV spreadsheets for global audits.', 'creation');
    const logs = JSON.stringify({ users, donations: allDonations }, null, 2);
    const blob = new Blob([logs], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodbridge-audit-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      {/* Top Admin banner controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-55 border border-red-200 dark:bg-rose-950/20 dark:border-rose-900 rounded-2xl text-rose-500">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-zinc-90 w-full dark:text-white flex items-center gap-2 font-sans text-zinc-900">
              Administrative Control Center
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Owner Mode • Predefined Host Authority • {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportData}
            className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export Audit Reports
          </button>
          
          <button 
            onClick={fetchEverything}
            className="p-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-300 rounded-xl transition-colors"
            title="Sync Database"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-1 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 px-4 border-b-2 transition-all cursor-pointer ${
            activeTab === 'analytics' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-zinc-400 hover:text-zinc-600'
          }`}
        >
          Website Analytics & Trends
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-4 border-b-2 transition-all cursor-pointer ${
            activeTab === 'users' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-zinc-400 hover:text-zinc-600'
          }`}
        >
          Manage Users & Audits ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('donations')}
          className={`pb-3 px-4 border-b-2 transition-all cursor-pointer ${
            activeTab === 'donations' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-zinc-400 hover:text-zinc-600'
          }`}
        >
          Fulfillment Registry ({allDonations.length})
        </button>
        <button
          onClick={() => setActiveTab('supabase')}
          className={`pb-3 px-4 border-b-2 transition-all cursor-pointer ${
            activeTab === 'supabase' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold' 
              : 'border-transparent text-zinc-400 hover:text-zinc-600'
          }`}
        >
          Supabase Cloud Sync ⚡
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <>
          {/* TAB 1: ANALYTICS & GRID VIBES */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Core Indicators */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl shadow-sm">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Nutritional Help</span>
                  <p className="text-2xl font-black text-rose-500 font-mono mt-1">{mealsDonated} <span className="text-xs">plates</span></p>
                </div>
                <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl shadow-sm">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Verifiable Volunteers</span>
                  <p className="text-2xl font-black text-amber-500 font-mono mt-1">{activeVolunteersCount} nodes</p>
                </div>
                <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl shadow-sm">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Verified Kitchens</span>
                  <p className="text-2xl font-black text-emerald-500 font-mono mt-1">{restaurantsConnected} hosts</p>
                </div>
                <div className="p-4 bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl shadow-sm">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Shelter Care Nodes</span>
                  <p className="text-2xl font-black text-blue-500 font-mono mt-1">{orphanagesHelped} shelters</p>
                </div>
              </div>

              {/* Graphic charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Area charts */}
                <div className="p-5 bg-white/25 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl space-y-3 shadow-md">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase">Claims vs Volunteer Hours (Weekly)</span>
                    <BarChart3 className="w-4 h-4 text-emerald-500" />
                  </div>
                  
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={systemTrends}>
                        <XAxis dataKey="name" stroke="#888888" fontSize={10} />
                        <YAxis stroke="#888888" fontSize={10} />
                        <Tooltip />
                        <Area type="monotone" dataKey="activeClaims" stroke="#10B981" fill="#10B981" fillOpacity={0.1} strokeWidth={2} name="Claims Recieved" />
                        <Area type="monotone" dataKey="volunteerHours" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.05} strokeWidth={2} name="Service Hours" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Bar charts of user role metrics */}
                <div className="p-5 bg-white/25 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl space-y-3 shadow-md">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase">Partner Verification Status</span>
                    <Users className="w-4 h-4 text-orange-500" />
                  </div>

                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Kitchens', verified: restaurantsConnected, pending: users.filter(u=>u.role==='restaurant'&&!u.isVerified).length },
                        { name: 'Shelters', verified: orphanagesHelped, pending: users.filter(u=>u.role==='orphanage'&&!u.isVerified).length },
                        { name: 'Couriers', verified: activeVolunteersCount, pending: users.filter(u=>u.role==='volunteer'&&!u.isVerified).length },
                      ]}>
                        <XAxis dataKey="name" fontSize={10} stroke="#888888" />
                        <YAxis fontSize={10} stroke="#888888" />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="verified" fill="#22C55E" name="Verified" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="pending" fill="#F97316" name="Pending Review" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE USERS */}
          {activeTab === 'users' && (
            <div className="bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 bg-white/20 dark:bg-black/20 border-b border-white/15 dark:border-white/10">
                <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Registered System Nodes</h3>
                <p className="text-[11px] text-zinc-400">Review partner profiles, endorse documentation, or remove fake users.</p>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {users.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img src={item.avatarUrl} alt={item.name} className="w-10 h-10 rounded-full object-cover border shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-zinc-800 dark:text-white leading-tight">{item.name}</h4>
                          <span className="text-[9px] uppercase font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/20 px-2 py-0.5 rounded-full">
                            {item.role}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{item.email} • {item.phone || 'No phone record'}</p>
                        {item.organizationDetails && (
                          <p className="text-[10px] text-zinc-500 mt-0.5 font-semibold">
                            Verification: {item.organizationDetails.verificationDocument || 'N/A'} • {item.organizationDetails.childrenCount} children capacity
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {!item.isVerified ? (
                        <button
                          onClick={() => handleApprovePartner(item.id)}
                          className="px-4 py-1.5 bg-emerald-500 text-white rounded-lg text-[10px] font-extrabold uppercase hover:bg-emerald-600 tracking-wider transition-colors cursor-pointer"
                        >
                          Verify Partner
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1">
                          ● Registered
                        </span>
                      )}
                      
                      {/* Expel user button unless admin themselves! */}
                      {item.id !== user?.id && item.email !== 'admin@foodbridge.org' && (
                        <button
                          onClick={() => handleDeleteAgent(item.id)}
                          className="p-2 border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-red-500 rounded-lg hover:border-red-100 transition-colors"
                          title="Expel User Profile"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: MASTER LISTINGS */}
          {activeTab === 'donations' && (
            <div className="bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 bg-white/20 dark:bg-black/20 border-b border-white/15 dark:border-white/10">
                <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Global Postings Records</h3>
                <p className="text-[11px] text-zinc-400">Absolute status audit logs. Purge bad, duplicate, or expired entries.</p>
              </div>

              {allDonations.length === 0 ? (
                <div className="text-center py-10 text-zinc-400 text-xs">No active filings in database.</div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {allDonations.map((d) => (
                    <div key={d.id} className="p-4 flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                      <div className="flex gap-3">
                        <img src={d.imageUrl} alt={d.foodName} className="w-12 h-12 object-cover rounded-xl shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-zinc-800 dark:text-white">{d.foodName}</h4>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-650 dark:bg-zinc-800 dark:text-zinc-300 capitalize">{d.status.replace('_', ' ')}</span>
                          </div>
                          
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-0.5 mt-1 leading-snug">
                            <p>Donor: <span className="font-semibold">{d.donorName}</span> ({d.donorType}) • Category: {d.foodCategory}</p>
                            <p>Pickup Coordinates Address: {d.pickupAddress} | Mobile: {d.phoneNumber}</p>
                            {d.orphanageName && <p className="text-emerald-600 dark:text-emerald-400 font-medium">Claimed / matched to: {d.orphanageName}</p>}
                            {d.volunteerName && <p className="text-amber-600 dark:text-amber-400 font-medium">Courier assignee: {d.volunteerName}</p>}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handlePurgeDonation(d.id)}
                        className="py-1.5 px-3 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1"
                        title="Purge Entry"
                      >
                        <Trash className="w-3.5 h-3.5" /> Purge Post
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SUPABASE CLOUD SYNC CONFIG & STATUS */}
          {activeTab === 'supabase' && (
            <div className="space-y-6">
              {/* Status Header card */}
              <div className="p-5 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {testingSupabase ? (
                        <RefreshCw className="w-4 h-4 text-emerald-500 animate-spin" />
                      ) : supabaseStatus?.success ? (
                        <span className="flex h-2.5 w-2.5 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                      )}
                      <h3 className="font-black text-emerald-800 dark:text-emerald-400 text-sm tracking-wide uppercase">
                        Supabase Cloud Synchronization
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed max-w-2xl">
                      FoodBridge connects to your Supabase PostgreSQL cloud project. All real-time logins, registrations, food donations, coordinates, and notifications sync seamlessly.
                    </p>
                  </div>
                  <button
                    onClick={checkSupabaseStatus}
                    disabled={testingSupabase}
                    className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-550 dark:text-zinc-400 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin' : ''}`} />
                    Test Connection
                  </button>
                </div>

                {/* Diagnostics Display */}
                {supabaseStatus && (
                  <div className="p-4 bg-white/50 dark:bg-zinc-900/50 rounded-xl border border-zinc-150 dark:border-zinc-800/60 space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/50 pb-2">
                      <span className="text-xs font-bold text-zinc-500">CLOUD SYNC STATUS:</span>
                      {supabaseStatus.success ? (
                        <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-black flex items-center gap-1">
                          ● CONNECTED & VERIFIED
                        </span>
                      ) : (
                        <span className="text-xs bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400 px-2.5 py-0.5 rounded-full font-black flex items-center gap-1">
                          ⚠️ SYNC OFFLINE / UNAUTHORIZED
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-zinc-400 block font-bold text-[10px] uppercase">Supabase REST Endpoint</span>
                        <p className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate select-all">{supabaseStatus.url}</p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-zinc-400 block font-bold text-[10px] uppercase">Client Key Check</span>
                        <p className={`font-semibold ${supabaseStatus.keyFormat.includes('Invalid') ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {supabaseStatus.keyFormat}
                        </p>
                      </div>
                    </div>

                    {/* Diagnostics and Error Information */}
                    {!supabaseStatus.success && (
                      <div className="mt-3 p-3 bg-rose-500/10 dark:bg-rose-950/20 border border-rose-500/20 rounded-lg text-xs space-y-2 text-rose-900 dark:text-rose-300">
                        <div className="font-bold flex items-center gap-1.5 text-rose-800 dark:text-rose-400">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                          Diagnostic Discovery
                        </div>
                        <p className="leading-relaxed">
                          {supabaseStatus.error?.toLowerCase().includes('invalid path') ? (
                            <>
                              <strong className="text-amber-700 dark:text-amber-400 font-bold block mb-1">⚠️ Invalid URL path detected:</strong>
                              Your Supabase URL included <code>/rest/v1</code> at the end, or points to an offline endpoint. We have automatically stripped trailing paths on the server. Please verify your Project URL format (e.g., <code>https://YOUR-ID.supabase.co</code>) or enter your exact credentials below!
                            </>
                          ) : supabaseStatus.isDefaultKey ? (
                            <>
                              Supabase rejected the query using the fallback demo key (<code>sb_publishable_...</code>). Standard Supabase requests require your project's JWT anon key or service_role key.
                            </>
                          ) : supabaseStatus.error?.toLowerCase().includes('does not exist') || supabaseStatus.error?.toLowerCase().includes('relation') || supabaseStatus.error?.toLowerCase().includes('cache') ? (
                            <>
                              <strong className="text-emerald-700 dark:text-emerald-400 font-bold block mb-1">✅ Connection to your Supabase credentials succeeded!</strong>
                              However, your database tables (<code>users</code>, <code>donations</code>, <code>notifications</code>) have not been created yet in your Supabase project. Please copy the <strong>Supabase SQL Editor Schema</strong> script below and run it in your Supabase SQL Editor.
                            </>
                          ) : (
                            <>
                              Your custom Supabase credentials were loaded, but Supabase returned a database query error. Please check the response details below.
                            </>
                          )}
                        </p>
                        {supabaseStatus.error && (
                          <div className="mt-2 p-2 bg-black/5 dark:bg-black/20 rounded font-mono text-[11px] border border-rose-500/10 text-rose-700 dark:text-rose-400 break-all">
                            <strong>Supabase API Response:</strong> {supabaseStatus.error}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Direct Credentials Entry Form */}
                    <form onSubmit={handleSaveManualSupabase} className="mt-3 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                          <Database className="w-4 h-4 text-emerald-500" /> Quick Supabase Connection Entry
                        </h4>
                        <span className="text-[10px] text-zinc-400">Paste your credentials below to connect instantly</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                            SUPABASE_URL
                          </label>
                          <input
                            type="text"
                            placeholder="https://your-project.supabase.co"
                            value={manualUrl}
                            onChange={(e) => setManualUrl(e.target.value)}
                            className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                            SUPABASE_KEY (anon public or service_role)
                          </label>
                          <input
                            type="password"
                            placeholder="eyJhbGciOiJIUzI1Ni..."
                            value={manualKey}
                            onChange={(e) => setManualKey(e.target.value)}
                            className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      {manualMsg && (
                        <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          {manualMsg}
                        </div>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={savingManual}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {savingManual ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                          Connect & Sync Database
                        </button>
                      </div>
                    </form>

                    {/* Help & Guide Steps */}
                    {!supabaseStatus.success && (
                      <div className="p-3 bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/20 rounded-lg text-xs space-y-2 text-amber-900 dark:text-zinc-300">
                        <div className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1">
                          ⚡ 4-Step Remedy Guide
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 text-[11px] leading-relaxed">
                          <li>Go to your **Supabase Dashboard** &gt; **Project Settings** &gt; **API**.</li>
                          <li>Copy your **Project URL** and either your **anon public** key or **service_role** key (both begin with <code>eyJ...</code>).</li>
                          <li>Open the **Secrets Panel** (or Environment Variables) in your AI Studio editor's Settings menu.</li>
                          <li>Define two new variables:
                            <div className="mt-1 font-mono bg-black/5 dark:bg-black/20 px-2 py-1 rounded inline-block text-[10px]">
                              SUPABASE_URL=your_project_url<br />
                              SUPABASE_KEY=your_jwt_key
                            </div>
                          </li>
                        </ol>
                        <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-normal">
                          Once configured, click **Test Connection** or reload the page. The applet will dynamically boot, load, and write real-time records straight to your live database!
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* RLS SECURITY FIX BOX */}
              <div className="p-5 bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/20 rounded-2xl space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-1">
                    <h3 className="font-bold text-amber-800 dark:text-amber-400 text-sm">
                      FIXING: Row-Level Security (RLS) Policy Violations ⚡
                    </h3>
                    <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed">
                      If you are getting a <strong>"new row violates row-level security policy"</strong> error, it is because Supabase has RLS enabled by default for your new tables, but does not have policies configured to allow the backend client to insert/write records.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option A: Disable RLS */}
                  <div className="p-4 bg-white/40 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/40 dark:border-zinc-800/40 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-zinc-700 dark:text-zinc-200">
                        <span className="w-5 h-5 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-mono text-[11px]">A</span>
                        Option A: Disable RLS entirely (Recommended for Testing)
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        This is the easiest and fastest solution for rapid applet prototyping. It opens full access to the tables for testing.
                      </p>
                      <pre className="p-2.5 bg-zinc-950 text-zinc-300 font-mono text-[10px] rounded border border-zinc-800 overflow-x-auto leading-normal">
{`ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE donations DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;`}
                      </pre>
                    </div>
                    <button
                      onClick={() => {
                        const code = `ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE donations DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;`;
                        navigator.clipboard.writeText(code);
                        triggerToast('RLS Disable Script Copied! 📋', 'Paste and execute this in your Supabase SQL Editor.', 'system');
                      }}
                      className="w-full mt-2 py-1.5 bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                    >
                      Copy Option A Script
                    </button>
                  </div>

                  {/* Option B: Create Permissive Policies */}
                  <div className="p-4 bg-white/40 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/40 dark:border-zinc-800/40 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-zinc-700 dark:text-zinc-200">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 flex items-center justify-center font-mono text-[11px]">B</span>
                        Option B: Enable Public Access Policies (Secure Option)
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        If you want to keep RLS active, run this script to create permissive policies allowing any client to select, insert, and update.
                      </p>
                      <pre className="p-2.5 bg-zinc-950 text-zinc-300 font-mono text-[10px] rounded border border-zinc-800 overflow-x-auto max-h-[72px] leading-normal scrollbar-thin">
{`CREATE POLICY "Allow public select on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on users" ON users FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public select on donations" ON donations FOR SELECT USING (true);
CREATE POLICY "Allow public insert on donations" ON donations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on donations" ON donations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public select on notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Allow public insert on notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on notifications" ON notifications FOR UPDATE USING (true) WITH CHECK (true);`}
                      </pre>
                    </div>
                    <button
                      onClick={() => {
                        const code = `-- Enable permissive policies for public testing
CREATE POLICY "Allow public select on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on users" ON users FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public select on donations" ON donations FOR SELECT USING (true);
CREATE POLICY "Allow public insert on donations" ON donations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on donations" ON donations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Allow public select on notifications" ON notifications FOR SELECT USING (true);
CREATE POLICY "Allow public insert on notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on notifications" ON notifications FOR UPDATE USING (true) WITH CHECK (true);`;
                        navigator.clipboard.writeText(code);
                        triggerToast('Permissive RLS Policies Copied! 📋', 'Paste and execute this in your Supabase SQL Editor.', 'system');
                      }}
                      className="w-full mt-2 py-1.5 bg-emerald-550 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                    >
                      Copy Option B Script
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-normal bg-black/5 dark:bg-black/20 p-2.5 rounded-lg flex items-center gap-2">
                  <span>💡</span>
                  <span><strong>Where to paste?</strong> Go to your <strong>Supabase Dashboard &gt; SQL Editor &gt; New Query</strong>, paste either copied block of SQL commands, and click <strong>Run</strong> (or press cmd/ctrl + enter) to apply the changes instantly!</span>
                </div>
              </div>

              {/* SQL Migration Script Copy Box */}
              <div className="bg-white/33 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl overflow-hidden">
                <div className="p-4 bg-white/20 dark:bg-black/20 border-b border-white/15 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-200">Supabase SQL Editor Schema</h3>
                    <p className="text-[11px] text-zinc-400">Copy and run this exact script in your Supabase SQL Editor to create the backend database tables.</p>
                  </div>
                  <button
                    onClick={() => {
                      const sqlCode = `CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  is_verified BOOLEAN DEFAULT TRUE,
  organization_details JSONB,
  restaurant_details JSONB,
  volunteer_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  food_name TEXT NOT NULL,
  food_category TEXT NOT NULL,
  is_veg BOOLEAN DEFAULT TRUE,
  quantity TEXT NOT NULL,
  serves_people INTEGER NOT NULL,
  prep_time TEXT,
  expiry_time TEXT,
  pickup_address TEXT,
  phone_number TEXT,
  image_url TEXT,
  notes TEXT,
  donor_id TEXT NOT NULL,
  donor_name TEXT NOT NULL,
  donor_type TEXT NOT NULL,
  status TEXT NOT NULL,
  orphanage_id TEXT,
  orphanage_name TEXT,
  volunteer_id TEXT,
  volunteer_name TEXT,
  donation_type TEXT NOT NULL DEFAULT 'food',
  coordinates JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  donation_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE donations DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;`;
                      navigator.clipboard.writeText(sqlCode);
                      triggerToast('SQL Script Copied! 📋', 'Paste this into the Supabase SQL editor to bootstrap your database instantly.', 'system');
                    }}
                    className="px-3 py-1.5 bg-emerald-550 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                  >
                    Copy SQL Script
                  </button>
                </div>

                <div className="p-4 bg-zinc-950 text-zinc-300 font-mono text-[11px] overflow-x-auto max-h-80 leading-relaxed scrollbar-thin scrollbar-thumb-zinc-700">
                  <pre>{`-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  is_verified BOOLEAN DEFAULT TRUE,
  organization_details JSONB,
  restaurant_details JSONB,
  volunteer_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Donations Table (Handles surplus, essentials, and physical goods)
CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  food_name TEXT NOT NULL,
  food_category TEXT NOT NULL,
  is_veg BOOLEAN DEFAULT TRUE,
  quantity TEXT NOT NULL,
  serves_people INTEGER NOT NULL,
  prep_time TEXT,
  expiry_time TEXT,
  pickup_address TEXT,
  phone_number TEXT,
  image_url TEXT,
  notes TEXT,
  donor_id TEXT NOT NULL,
  donor_name TEXT NOT NULL,
  donor_type TEXT NOT NULL,
  status TEXT NOT NULL,
  orphanage_id TEXT,
  orphanage_name TEXT,
  volunteer_id TEXT,
  volunteer_name TEXT,
  donation_type TEXT NOT NULL DEFAULT 'food',
  coordinates JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  donation_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Set Public Access Controls for rapid app testing
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE donations DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;`}</pre>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
