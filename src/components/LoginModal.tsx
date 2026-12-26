/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from './AuthContext.js';
import { FoodBridgeLogo } from './Icons.js';
import { X, Mail, Sparkles, User, MapPin, Phone, Truck, Shield, Building } from 'lucide-react';

export default function LoginModal() {
  const { showLoginModal, setShowLoginModal, login, loginError, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login form status
  const [typedEmail, setTypedEmail] = useState('');

  // Register form status
  const [regEmail, setRegEmail] = useState('');
  const [regName, setRegName] = useState('');
  const [regRole, setRegRole] = useState<'donor' | 'restaurant' | 'volunteer' | 'orphanage'>('donor');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  
  // Custom Sector Onboarding fields
  const [cuisineType, setCuisineType] = useState('Organic Provisions');
  const [operatingHours, setOperatingHours] = useState('09:00 AM - 09:00 PM');
  const [childrenCount, setChildrenCount] = useState('25');
  const [capacity, setCapacity] = useState('40');
  const [vehicleType, setVehicleType] = useState<'bike' | 'car'>('bike');

  if (!showLoginModal) return null;

  const handleGoogleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typedEmail) {
      const ok = await login(typedEmail.trim());
      if (ok) {
        setShowLoginModal(false);
        setTypedEmail('');
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regName) return;

    const registrationData: any = {
      name: regName.trim(),
      role: regRole,
      phone: regPhone.trim() || undefined,
      address: regAddress.trim() || undefined,
    };

    if (regRole === 'restaurant') {
      registrationData.cuisineType = cuisineType;
      registrationData.operatingHours = operatingHours;
    } else if (regRole === 'orphanage') {
      registrationData.childrenCount = Number(childrenCount) || 30;
      registrationData.capacity = Number(capacity) || 50;
    } else if (regRole === 'volunteer') {
      registrationData.vehicleType = vehicleType;
    }

    const ok = await login(regEmail.trim(), registrationData);
    if (ok) {
      setShowLoginModal(false);
      setRegEmail('');
      setRegName('');
      setRegPhone('');
      setRegAddress('');
    }
  };

  const handleQuickLogin = async (email: string) => {
    const ok = await login(email);
    if (ok) {
      setShowLoginModal(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/70 backdrop-blur-md z-[10000] p-4 overflow-y-auto flex items-center justify-center">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-5 my-auto transition-all animate-in fade-in zoom-in-95 duration-200">
        
        <button 
          onClick={() => setShowLoginModal(false)}
          disabled={loading}
          className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 cursor-pointer disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="space-y-1.5 text-center">
          <div className="w-10 h-10 bg-zinc-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <FoodBridgeLogo size={30} />
          </div>
          <h2 className="text-md font-black tracking-tight text-zinc-900 dark:text-white">Partner Portal Security</h2>
          <p className="text-[10px] text-zinc-400">Authenticating with official secure sandbox registers.</p>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            disabled={loading}
            onClick={() => setActiveTab('login')}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'login' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => setActiveTab('register')}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'register' ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400' : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
          >
            Register Partner
          </button>
        </div>

        {/* Error Feedback Notice */}
        {loginError && (
          <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-605 dark:text-rose-400 rounded-xl text-left font-medium text-[11px] animate-pulse">
             ⚠️ {loginError}
          </div>
        )}

        {activeTab === 'login' ? (
          <div className="space-y-4">
            {/* Custom inputs */}
            <form onSubmit={handleGoogleLogin} className="space-y-3">
              <div className="relative text-left">
                <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 mb-1">Verify Email Coordinate</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    disabled={loading}
                    placeholder="e.g. ethan@organization.org"
                    value={typedEmail}
                    onChange={(e) => setTypedEmail(e.target.value)}
                    className="w-full text-xs p-3.5 pl-9 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
              >
                {loading ? 'Authenticating Credentials...' : 'Continue Credentials Authorization'}
              </button>
            </form>

            {/* Quick selectors for simulator evaluation */}
            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 text-left space-y-2">
              <span className="text-[9px] uppercase font-bold text-zinc-500 dark:text-zinc-400 tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Fast-Sign-In Showcase (Evaluation Mode)
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <button
                  onClick={() => handleQuickLogin('admin@foodbridge.org')}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:border-emerald-500 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 text-left font-bold line-clamp-1 cursor-pointer bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 disabled:opacity-50"
                >
                  👑 Admin Ethan
                </button>
                <button
                  onClick={() => handleQuickLogin('greenbites@restaurant.com')}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:border-emerald-500 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 text-left font-bold line-clamp-1 cursor-pointer bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 disabled:opacity-50"
                >
                  🍳 Green Bistro
                </button>
                <button
                  onClick={() => handleQuickLogin('jane@donor.com')}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:border-emerald-500 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 text-left font-bold line-clamp-1 cursor-pointer bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 disabled:opacity-50"
                >
                  👴 John Giver
                </button>
                <button
                  onClick={() => handleQuickLogin('alex@volunteer.com')}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:border-emerald-500 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 text-left font-bold line-clamp-1 cursor-pointer bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 disabled:opacity-50"
                >
                  🚲 Alex Courier
                </button>
                <button
                  onClick={() => handleQuickLogin('salvationshelter@orphanage.org')}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:border-emerald-500 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 text-left font-bold line-clamp-1 cursor-pointer bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 col-span-2 disabled:opacity-50"
                >
                  🏡 Salvation Shelter
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5 text-left max-h-[60vh] overflow-y-auto pr-1">
            {/* Email Field */}
            <div className="space-y-1">
              <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  disabled={loading}
                  placeholder="e.g. foodbridgeorg@gmail.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full text-xs p-3.5 pl-9 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            {/* Name/Org Field */}
            <div className="space-y-1">
              <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Representative / Agency Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  required
                  disabled={loading}
                  placeholder="e.g. Westside Soup Kitchen"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full text-xs p-3.5 pl-9 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            {/* Sector Picker */}
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Select Sector Partnership</label>
              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setRegRole('donor')}
                  className={`p-2.5 border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${regRole === 'donor' ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span>Food Donor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('restaurant')}
                  className={`p-2.5 border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${regRole === 'restaurant' ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}
                >
                  <Building className="w-4 h-4 shrink-0" />
                  <span>Restaurant</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('volunteer')}
                  className={`p-2.5 border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${regRole === 'volunteer' ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}
                >
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>Volunteer Courier</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('orphanage')}
                  className={`p-2.5 border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${regRole === 'orphanage' ? 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'}`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Orphanage/Shelter</span>
                </button>
              </div>
            </div>

            {/* General Contact Details */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    disabled={loading}
                    placeholder="+91 8985284209"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full text-xs p-3 pl-8 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400">Address/Location</label>
                <div className="relative">
                  <MapPin className="absolute left-2.5 top-3.5 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    disabled={loading}
                    placeholder="G.Pulla Reddy Engineering College, Kurnool"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    className="w-full text-xs p-3 p-3 pl-8 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white/30 dark:bg-black/20 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Sector Specific Subforms */}
            {regRole === 'restaurant' && (
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl space-y-2 text-[11px] animate-fadeIn">
                <span className="font-bold text-emerald-500 block uppercase tracking-wider text-[9px]">Restaurant Operating Profiles</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] text-zinc-400 mb-0.5">Cuisine Specialties</label>
                    <input
                      type="text"
                      className="w-full p-2 text-xs border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white"
                      value={cuisineType}
                      onChange={(e) => setCuisineType(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-zinc-400 mb-0.5">Kitchen Hours</label>
                    <input
                      type="text"
                      className="w-full p-2 text-xs border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white"
                      value={operatingHours}
                      onChange={(e) => setOperatingHours(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {regRole === 'orphanage' && (
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl space-y-2 text-[11px] animate-fadeIn">
                <span className="font-bold text-emerald-500 block uppercase tracking-wider text-[9px]">Shelter Intake Specs</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] text-zinc-400 mb-0.5">Children Count</label>
                    <input
                      type="number"
                      className="w-full p-2 text-xs border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white"
                      value={childrenCount}
                      onChange={(e) => setChildrenCount(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-zinc-400 mb-0.5">Intake Capacity</label>
                    <input
                      type="number"
                      className="w-full p-2 text-xs border rounded-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-white"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {regRole === 'volunteer' && (
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl space-y-2 text-[11px] animate-fadeIn">
                <span className="font-bold text-emerald-500 block uppercase tracking-wider text-[9px]">Courier Vehicle Specifications</span>
                <div>
                  <label className="block text-[9px] text-zinc-400 mb-0.5">Active Transit Vehicle</label>
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setVehicleType('bike')}
                      className={`flex-1 p-2 border rounded-lg text-xs font-semibold ${vehicleType === 'bike' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-200 dark:border-zinc-800'}`}
                    >
                      Bicycle/Scooter
                    </button>
                    <button
                      type="button"
                      onClick={() => setVehicleType('car')}
                      className={`flex-1 p-2 border rounded-lg text-xs font-semibold ${vehicleType === 'car' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'border-zinc-200 dark:border-zinc-800'}`}
                    >
                      Automobile/Van
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl bg-emerald-600 text-white dark:bg-emerald-500 hover:opacity-90 active:scale-95 transition-all text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
            >
              {loading ? 'Creating Program Profile...' : 'Complete Program Registration'}
            </button>
          </form>
        )}

        <p className="text-[9px] text-zinc-400 text-center">All session records operate strictly in Express safe server memory.</p>
      </div>
    </div>
  );
}
