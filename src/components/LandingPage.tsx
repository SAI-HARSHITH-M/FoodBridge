/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext.js';
import { useNotifications } from './NotificationCenter.js';
import { FoodBridgeLogo } from './Icons.js';
import { 
  Heart, ArrowRight, Shield, Award, Users, Utensils, 
  ChevronLeft, ChevronRight, CheckCircle2, Star,
  Truck, Building2, ClipboardList, RefreshCw, Database,
  Activity, Package, Clock, MapPin, Trophy, Crown, Medal,
  Sparkles, Quote, Calendar, Gift, Shirt, Zap, Check, MousePointerClick, Navigation
} from 'lucide-react';
import { motion } from 'motion/react';
import { Donation, AppStats } from '../types.js';

// Animated Count Indicator Up component
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = target;
    if (start === end) return;

    const totalDuration = 1800; // ms
    const incrementTime = Math.max(Math.floor(totalDuration / end), 15);
    
    const timer = setInterval(() => {
      start += Math.ceil(end / 80); // speed up step
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [target]);

  return (
    <span className="font-mono font-black text-3xl md:text-4xl text-emerald-650 dark:text-orange-400">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

// Slidings images categories
const CAROUSEL_SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1200',
    title: 'Surplus Food Deliveries',
    desc: 'Volunteers and community service couriers packaging and serving warm organic ingredients to local families.'
  },
  {
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200',
    title: 'Partner Kitchen Dispatches',
    desc: 'Local restaurants preparing bulk platters from extra high-grade lunch stocks to minimize landfill waste.'
  },
  {
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200',
    title: 'Nourishing Shelters',
    desc: 'Smiling children receiving nutritional meals and fruit packages at saint jude care centers.'
  },
  {
    image: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?w=1200',
    title: 'Safe Hygienic Packaging',
    desc: 'Standardized insulated food grade boxes keeping bulk protein, grains, and salads fresh during transit.'
  },
  {
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=1200',
    title: 'United Community Activities',
    desc: 'Collaborative platform tying hotels, NGOs, and individual drivers together inside a secure network.'
  }
];

const FLOWCHART_STEPS = [
  {
    step: 1,
    title: 'Donor Lists Details',
    subtitle: 'Food, Clothes or Toys Posted',
    role: 'Donor (Kitchen / Individual)',
    badge: 'Step 01',
    icon: ClipboardList,
    color: 'emerald',
    badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    hoverGlow: 'hover:border-emerald-500 hover:shadow-emerald-500/10 hover:shadow-xl',
    activeRing: 'border-emerald-500 ring-4 ring-emerald-500/20 bg-emerald-500/5',
    connectorLabel: 'Dispatch Posted',
    description: 'Kitchen staff or donors list batch dish names, serves count, diet specs, or clothing & toy bundles with expiry countdowns.',
    highlights: ['Instant Photo & Category Tagging', 'Safety Expiry Verification', 'Geo-Radius Alerting'],
    timeEstimate: '< 45 seconds',
    ctaLabel: 'Launch Donor Flow'
  },
  {
    step: 2,
    title: 'Orphanage Claims',
    subtitle: 'Shelter reviews & reserves',
    role: 'Vetted Shelter Manager',
    badge: 'Step 02',
    icon: Building2,
    color: 'sky',
    badgeBg: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    hoverGlow: 'hover:border-sky-500 hover:shadow-sky-500/10 hover:shadow-xl',
    activeRing: 'border-sky-500 ring-4 ring-sky-500/20 bg-sky-500/5',
    connectorLabel: 'Claim Reserved',
    description: 'Surrounding vetted orphanages and care centers review portion sizes and claim matching dispatches with a single tap.',
    highlights: ['Instant Shelter Matching', 'Dietary & Quantity Check', 'Priority Reservation'],
    timeEstimate: 'Instant (< 2 min)',
    ctaLabel: 'Launch Shelter Flow'
  },
  {
    step: 3,
    title: 'Rider Pickup',
    subtitle: 'Volunteer collects payload',
    role: 'Volunteer Rider / Courier',
    badge: 'Step 03',
    icon: Truck,
    color: 'amber',
    badgeBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    hoverGlow: 'hover:border-amber-500 hover:shadow-amber-500/10 hover:shadow-xl',
    activeRing: 'border-amber-500 ring-4 ring-amber-500/20 bg-amber-500/5',
    connectorLabel: 'Payload In-Transit',
    description: 'Nearest active volunteer driver receives turn-by-turn navigation coordinates to pick up items and transport them safely.',
    highlights: ['GPS Turn-By-Turn Route', 'Insulated Thermal Transport', 'Live ETA Notifications'],
    timeEstimate: '10-25 mins',
    ctaLabel: 'Launch Rider Flow'
  },
  {
    step: 4,
    title: 'Safe Handover',
    subtitle: 'Verified delivery & smile!',
    role: 'Recipients & Community',
    badge: 'Step 04',
    icon: CheckCircle2,
    color: 'purple',
    badgeBg: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    hoverGlow: 'hover:border-purple-500 hover:shadow-purple-500/10 hover:shadow-xl',
    activeRing: 'border-purple-500 ring-4 ring-purple-500/20 bg-purple-500/5',
    connectorLabel: 'Handover Verified',
    description: 'Rider drops off insulated containers or supplies at the shelter. Facility manager completes digital verification.',
    highlights: ['Digital OTP / Receipt Log', 'Safety & Hygiene Confirmed', 'Impact Logged on Leaderboard'],
    timeEstimate: 'Completed 🎉',
    ctaLabel: 'View Impact Leaderboard'
  }
];

interface LandingPageProps {
  onStartAction: (roleHint?: string) => void;
  onNavigateSection: (sectionId: string) => void;
}

export default function LandingPage({ onStartAction, onNavigateSection }: LandingPageProps) {
  const { user, login } = useAuth();
  const { triggerToast } = useNotifications();

  const [liveDonations, setLiveDonations] = useState<Donation[]>([]);
  const [liveStats, setLiveStats] = useState<AppStats | null>(null);
  const [isTickerLoading, setIsTickerLoading] = useState(false);
  const [leaderboardCategory, setLeaderboardCategory] = useState<'all' | 'food' | 'clothing' | 'toys'>('all');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const fetchLiveSupabaseData = async () => {
    setIsTickerLoading(true);
    try {
      const [donationsRes, analyticsRes] = await Promise.all([
        fetch('/api/donations'),
        fetch('/api/analytics')
      ]);
      if (donationsRes.ok) {
        const data = await donationsRes.json();
        setLiveDonations(data);
      }
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setLiveStats(analyticsData.stats);
      }
      setLastSynced(new Date());
    } catch (err) {
      console.error('Error fetching dynamic Supabase data:', err);
    } finally {
      setIsTickerLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveSupabaseData();
    const interval = setInterval(fetchLiveSupabaseData, 15000); // Poll every 15s for dynamic freshness
    return () => clearInterval(interval);
  }, []);

  // Carousel controls
  const [slideIdx, setSlideIdx] = useState(0);

  const handleStepClick = async (stepNum: number) => {
    switch (stepNum) {
      case 1:
        // Donor
        if (!user) {
          triggerToast('Loading Giver Workspace', 'Securing our Partner Giver portal simulation...', 'system');
          const ok = await login('greenbites@restaurant.com');
          if (ok) {
            onStartAction('restaurant');
          }
        } else {
          onStartAction('restaurant');
        }
        break;
      case 2:
        // Orphanage
        if (!user) {
          triggerToast('Loading Shelter Workspace', 'Securing Salvation Shelter Recipient simulation...', 'system');
          const ok = await login('salvationshelter@orphanage.org');
          if (ok) {
            onStartAction('orphanage');
          }
        } else {
          onStartAction('orphanage');
        }
        break;
      case 3:
        // Volunteer
        if (!user) {
          triggerToast('Loading Volunteer Workspace', 'Securing active Courier driver simulation...', 'system');
          const ok = await login('alex@volunteer.com');
          if (ok) {
            onStartAction('volunteer');
          }
        } else {
          onStartAction('volunteer');
        }
        break;
      case 4:
        // Delivery Finalized
        const el = document.getElementById('leaderboard-sec');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          triggerToast('Leaderboard Track', 'Check out top donor contributors on the live leaderboard!', 'creation');
        }
        break;
    }
  };

  // Auto carousel slide loop (4 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx(prev => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleNextSlide = () => {
    setSlideIdx(prev => (prev + 1) % CAROUSEL_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setSlideIdx(prev => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const formatTimeAgo = (isoString?: string) => {
    if (!isoString) return 'Recently';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const leaderboardDonations = liveDonations.filter(d => {
    if (leaderboardCategory === 'food') {
      return d.donationType === 'food' || ['Cooked Meals', 'Bakery', 'Veg/Fruits', 'Dry Groceries', 'Packaged Foods'].includes(d.foodCategory) || (d.foodName && (d.foodName.toLowerCase().includes('salad') || d.foodName.toLowerCase().includes('stew') || d.foodName.toLowerCase().includes('soup') || d.foodName.toLowerCase().includes('bread') || d.foodName.toLowerCase().includes('rice')));
    }
    if (leaderboardCategory === 'clothing') {
      return d.foodCategory === 'Clothing' || (d.foodName && (d.foodName.toLowerCase().includes('coat') || d.foodName.toLowerCase().includes('sweater') || d.foodName.toLowerCase().includes('cloth') || d.foodName.toLowerCase().includes('blanket')));
    }
    if (leaderboardCategory === 'toys') {
      return ['Toys & Play Kits', 'Books & School Supplies'].includes(d.foodCategory) || (d.foodName && (d.foodName.toLowerCase().includes('toy') || d.foodName.toLowerCase().includes('book') || d.foodName.toLowerCase().includes('game') || d.foodName.toLowerCase().includes('block')));
    }
    return true;
  }).slice(0, 5);

  return (
    <div className="space-y-16" id="foodbridge-landing-page">
      {/* PROFESSIONAL IMAGE SLIDING CAROUSEL */}
      <section className="relative h-[250px] md:h-[420px] rounded-3xl overflow-hidden shadow-2xl border border-zinc-200/50 dark:border-zinc-800" id="landing-carousel-panel">
        <div className="absolute inset-0 bg-black/40 z-10" />
        
        {/* Active image slide */}
        <img
          src={CAROUSEL_SLIDES[slideIdx].image}
          alt="FoodBridge Slideshow"
          className="w-full h-full object-cover transition-all duration-1000 transform scale-105"
        />

        {/* Carousel Details content overlay */}
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 z-20 text-white space-y-2 backdrop-gradient">
          <motion.h3 
            key={slideIdx + '_title'}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-lg md:text-2xl font-black tracking-tight"
          >
            {CAROUSEL_SLIDES[slideIdx].title}
          </motion.h3>
          <motion.p 
            key={slideIdx + '_desc'}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs md:text-sm text-zinc-200 line-clamp-2 max-w-2xl font-sans"
          >
            {CAROUSEL_SLIDES[slideIdx].desc}
          </motion.p>
        </div>

        {/* Arrow Navigation */}
        <button
          onClick={handlePrevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/40 border border-white/10 text-white transition-colors z-20 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={handleNextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/20 hover:bg-white/40 border border-white/10 text-white transition-colors z-20 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bullet indicators */}
        <div className="absolute top-4 right-4 flex gap-1 z-20 bg-black/20 p-2 rounded-full">
          {CAROUSEL_SLIDES.map((_, idx) => (
            <span
              key={idx}
              className={`w-2 h-2 rounded-full transition-all ${
                slideIdx === idx ? 'bg-orange-500 w-4' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* HERO SECTION */}
      <section className="text-center max-w-3xl mx-auto space-y-6 pt-4" id="home-sec">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider select-none">
          <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500 animate-pulse" />
          The Social Impact Initiative
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black font-sans text-zinc-90 w-full tracking-tight text-zinc-900 leading-none dark:text-white">
          Connecting <span className="text-emerald-500">Surplus Food</span> with <span className="text-orange-500">Empty Plates</span>
        </h1>
        
        <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
          FoodBridge is a trusted portal bridging restaurants, event organizers, and households who have extra edible food, directly to local orphanages, shelters, and communities in need.
        </p>

        {/* Buttons Action */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => onStartAction('restaurant')}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/10 active:scale-95"
          >
            Donate Food & Goods
          </button>
          
          <button
            onClick={() => onStartAction('volunteer')}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-500/10 active:scale-95"
          >
            Become Volunteer
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('how-it-works-sec');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Learn More
          </button>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      {(() => {
        const clothesCount = liveStats?.clothesDonated ?? liveDonations.filter(d => d.foodCategory === 'Clothing' || d.donationType === 'clothing' || (d.foodName && (d.foodName.toLowerCase().includes('coat') || d.foodName.toLowerCase().includes('sweater') || d.foodName.toLowerCase().includes('cloth') || d.foodName.toLowerCase().includes('blanket')))).reduce((acc, d) => acc + (d.servesPeople || 1), 0);
        
        const toysCount = liveStats?.toysDonated ?? liveDonations.filter(d => ['Toys & Play Kits', 'Books & School Supplies', 'Toys & Recreation'].includes(d.foodCategory) || d.donationType === 'toys' || (d.foodName && (d.foodName.toLowerCase().includes('toy') || d.foodName.toLowerCase().includes('book') || d.foodName.toLowerCase().includes('game') || d.foodName.toLowerCase().includes('puzzle') || d.foodName.toLowerCase().includes('block')))).reduce((acc, d) => acc + (d.servesPeople || 1), 0);

        const mealsCount = liveStats?.mealsDonated ?? liveDonations.filter(d => d.donationType === 'food' || !d.donationType || ['Cooked Meals', 'Bakery', 'Veg/Fruits', 'Dry Groceries', 'Packaged Foods'].includes(d.foodCategory)).reduce((acc, d) => acc + (d.servesPeople || 0), 0);

        const volunteersCount = liveStats?.activeVolunteers ?? 0;
        const sheltersCount = liveStats ? (liveStats.restaurantsConnected + liveStats.orphanagesHelped) : 0;

        const availableStats = [
          {
            key: 'mealsDonated',
            label: 'Meals Donated',
            value: mealsCount,
            suffix: '+',
            description: 'Cooked helpings'
          },
          {
            key: 'clothesDonated',
            label: 'Clothes Donated',
            value: clothesCount,
            suffix: ' items',
            description: 'Coats & warm wear'
          },
          {
            key: 'toysDonated',
            label: 'Toys & Essentials',
            value: toysCount,
            suffix: ' kits',
            description: 'Toys, books & supplies'
          },
          {
            key: 'activeVolunteers',
            label: 'Active Volunteers',
            value: volunteersCount,
            suffix: ' nodes',
            description: 'Verified eco-riders'
          },
          {
            key: 'sheltersConnected',
            label: 'Kitchens & Shelters',
            value: sheltersCount,
            suffix: ' hubs',
            description: 'Hotels & shelters'
          }
        ].filter(st => st.value !== undefined && st.value !== null && Number(st.value) >= 0);

        return (
          <section className="bg-white/20 dark:bg-white/5 backdrop-blur-xl border border-white/25 dark:border-white/10 rounded-3xl p-6 md:p-8 overflow-hidden space-y-4" id="stats-panel">
            <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Database className="w-3 h-3" /> Live Supabase Real-Time Impact
                </span>
              </div>
              {lastSynced && (
                <span className="text-[9px] text-zinc-400 font-mono">
                  Synced: {lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              )}
            </div>

            <div
              className="grid gap-2 md:gap-4 text-center divide-x divide-zinc-150 dark:divide-zinc-800 overflow-x-auto min-w-[640px] md:min-w-0"
              style={{ gridTemplateColumns: `repeat(${availableStats.length}, minmax(0, 1fr))` }}
            >
              {availableStats.map((statItem, idx) => (
                <div key={statItem.key} className={`space-y-1.5 py-1 ${idx > 0 ? 'pl-2 md:pl-4' : ''}`}>
                  <span className="text-[9px] md:text-[10px] uppercase font-bold text-zinc-400 block tracking-widest leading-none truncate">{statItem.label}</span>
                  <AnimatedCounter target={statItem.value} suffix={statItem.suffix} />
                  <p className="text-[9px] md:text-[10px] text-zinc-450 dark:text-zinc-500 truncate">{statItem.description}</p>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* ABOUT US SECTION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center" id="about-sec">
        <div className="space-y-4">
          <span className="text-xs uppercase font-bold text-orange-500 tracking-wider">About FoodBridge</span>
          <h2 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white leading-tight font-sans">
            Guarding Hygiene & Minimizing Carbon Waste
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
            Every day, hotels and catering networks are left with perfectly sanitary premium dining surplus. Simultaneously, nearby orphanages struggle to secure regular meals. FoodBridge bridges this structural gap using high-speed volunteer networks.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-4 bg-white/35 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl flex items-start gap-2">
              <Shield className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-zinc-800 dark:text-zinc-200">Temp Monitored</span>
                <p className="text-[10px] mt-0.5 text-zinc-500 dark:text-zinc-400">Strict safety checklists.</p>
              </div>
            </div>
            <div className="p-4 bg-white/35 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl flex items-start gap-2">
              <Award className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-zinc-800 dark:text-zinc-200">Carbon Credited</span>
                <p className="text-[10px] mt-0.5 text-zinc-500 dark:text-zinc-400">Saves co2 landfill smoke.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden aspect-video border dark:border-zinc-800 shadow-lg relative bg-zinc-100">
          <img
            src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800"
            alt="Food donation impact"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-emerald-500/10" />
        </div>
      </section>

      {/* VISUAL HOW IT WORKS FLOWCHART (NON-CLICKABLE) */}
      <section className="space-y-8" id="how-it-works-sec">
        {/* Section Title */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white leading-tight">
            How FoodBridge Works
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            A simple 4-step operational flowchart moving food, clothes & essentials from donors to orphanages.
          </p>
        </div>

        {/* FLOWCHART PIPELINE WRAPPER */}
        <div className="relative bg-white/20 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-3xl p-6 md:p-8 space-y-8 shadow-xl">
          
          {/* Top Real-Time Connection Track (Desktop) */}
          <div className="hidden lg:flex items-center justify-between px-8 py-3.5 bg-black/5 dark:bg-white/5 rounded-2xl border border-zinc-200/50 dark:border-zinc-800 text-xs font-bold">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Step 1: Donor Kitchen</span>
            </div>
            <div className="flex-1 mx-4 h-0.5 bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 relative overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-white/50 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
              <span>Step 2: Vetted Shelter</span>
            </div>
            <div className="flex-1 mx-4 h-0.5 bg-gradient-to-r from-sky-500 via-amber-500 to-purple-500 relative overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-white/50 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Step 3: Volunteer Rider</span>
            </div>
            <div className="flex-1 mx-4 h-0.5 bg-gradient-to-r from-amber-500 to-purple-500 relative overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-white/50 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
              <span>Step 4: Happy Children</span>
            </div>
          </div>

          {/* FLOWCHART NODES GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {FLOWCHART_STEPS.map((s, idx) => {
              const StepIcon = s.icon;

              return (
                <div key={s.step} className="relative flex flex-col justify-between">
                  {/* Flowchart Connector Arrow between Nodes (Desktop) */}
                  {idx < FLOWCHART_STEPS.length - 1 && (
                    <div className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 items-center justify-center pointer-events-none">
                      <div className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-emerald-500/40 text-emerald-500 shadow-md flex items-center justify-center">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  )}

                  {/* Flowchart Node Card (Static / Non-clickable Visual Container) */}
                  <div
                    className={`w-full h-full p-5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between space-y-4 shadow-sm relative overflow-hidden bg-white/40 dark:bg-white/5 border-white/20 dark:border-white/10 ${s.hoverGlow}`}
                  >
                    {/* Node Top Header */}
                    <div>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border ${s.badgeBg}`}>
                        {s.badge}
                      </span>
                    </div>

                    {/* Node Icon & Title */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl border bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shrink-0">
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white leading-tight">
                            {s.title}
                          </h4>
                          <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                            Role: {s.role}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-350 pt-1">
                        {s.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DYNAMIC TOP DONORS LEADERBOARD WITH MOTIVATING QUOTE */}
      <section className="bg-white/20 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl" id="leaderboard-sec">
        {/* SECTION HEADER & SYNC INDICATOR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200/50 dark:border-zinc-800/80 pb-5">
          <div className="space-y-1 text-left">
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
              Top Donors Leaderboard <Trophy className="w-6 h-6 text-amber-500 animate-bounce" />
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Celebrating top philanthropic contributors donating food, clothing, toys & essential care.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button 
              onClick={fetchLiveSupabaseData}
              disabled={isTickerLoading}
              className="px-3.5 py-2 bg-amber-500/10 dark:bg-amber-500/20 hover:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTickerLoading ? 'animate-spin' : ''}`} />
              <span>{isTickerLoading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            {lastSynced && (
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:inline font-mono">
                Updated {lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </div>
        </div>

        {/* MOTIVATING QUOTE BANNER */}
        <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-emerald-500/10 border border-amber-500/25 dark:border-amber-500/20 rounded-2xl p-4 md:p-5 flex items-start gap-4 text-left shadow-sm">
          <div className="p-3 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 shadow-inner">
            <Quote className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs md:text-sm font-semibold italic text-zinc-800 dark:text-zinc-200 leading-relaxed">
              "No one has ever become poor by giving. Generosity transforms communities, satisfies hunger, and brings smiles to every orphan's face."
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                — Anne Frank
              </span>
              <span className="text-zinc-400">•</span>
              <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Inspired Giving Network
              </span>
            </div>
          </div>
        </div>

        {/* CATEGORY FILTER TABS */}
        <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
          <div className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800">
            <button
              onClick={() => setLeaderboardCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                leaderboardCategory === 'all'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> All Categories
            </button>
            <button
              onClick={() => setLeaderboardCategory('food')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                leaderboardCategory === 'food'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" /> 🍲 Food
            </button>
            <button
              onClick={() => setLeaderboardCategory('clothing')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                leaderboardCategory === 'clothing'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" /> 🧥 Clothes
            </button>
            <button
              onClick={() => setLeaderboardCategory('toys')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                leaderboardCategory === 'toys'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Gift className="w-3.5 h-3.5" /> 🧸 Toys, Books & other essentials
            </button>
          </div>

          <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 font-mono">
            Showing Top {leaderboardDonations.length} Donors
          </span>
        </div>

        {/* LEADERBOARD DATA TABLE / LIST */}
        {isTickerLoading && liveDonations.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-zinc-200/50 dark:bg-zinc-800/50 h-16 rounded-2xl"></div>
            ))}
          </div>
        ) : leaderboardDonations.length === 0 ? (
          <div className="text-center py-10 bg-black/5 dark:bg-white/5 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800">
            <Trophy className="w-8 h-8 mx-auto text-zinc-400 mb-2" />
            <p className="text-xs text-zinc-500 font-bold">No donors recorded in this category yet. Be the first to donate!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboardDonations.map((donation, index) => {
              const rank = index + 1;
              const isGold = rank === 1;
              const isSilver = rank === 2;
              const isBronze = rank === 3;

              return (
                <div 
                  key={donation.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 text-left shadow-sm ${
                    isGold 
                      ? 'bg-amber-500/10 dark:bg-amber-950/20 border-amber-500/40 shadow-amber-500/5 hover:border-amber-500' 
                      : isSilver 
                      ? 'bg-zinc-200/40 dark:bg-zinc-800/30 border-zinc-400/40 hover:border-zinc-400' 
                      : isBronze 
                      ? 'bg-orange-500/10 dark:bg-orange-950/20 border-orange-500/30 hover:border-orange-500' 
                      : 'bg-white/40 dark:bg-white/5 border-white/20 dark:border-white/10 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {/* LEFT: RANK BADGE & DONOR NAME */}
                  <div className="flex items-center gap-3.5 min-w-[220px]">
                    <div className="shrink-0 flex items-center justify-center">
                      {isGold ? (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center font-black shadow-md border border-amber-300">
                          <Crown className="w-5 h-5" />
                        </div>
                      ) : isSilver ? (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-300 to-slate-500 text-white flex items-center justify-center font-black shadow-md border border-slate-200">
                          <Medal className="w-5 h-5" />
                        </div>
                      ) : isBronze ? (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-700 to-orange-700 text-white flex items-center justify-center font-black shadow-md border border-amber-600">
                          <Award className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-2xl bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 font-extrabold text-xs flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                          #{rank}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-zinc-900 dark:text-white">
                          {donation.donorName}
                        </span>
                        {isGold && <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">Top Contributor</span>}
                      </div>
                      <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 capitalize flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-zinc-400" /> {donation.donorType} donor
                      </span>
                    </div>
                  </div>

                  {/* MIDDLE: WHAT & HOW MUCH / HOW MANY */}
                  <div className="flex-1 space-y-1 bg-black/5 dark:bg-white/5 p-2.5 rounded-xl border border-zinc-200/40 dark:border-zinc-800/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-amber-600 dark:text-amber-400">
                        What Donated
                      </span>
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 font-mono">
                        {donation.quantity}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                      {donation.foodName}
                    </p>
                  </div>

                  {/* RIGHT: TO WHOM & WHEN */}
                  <div className="flex items-center justify-between md:justify-end gap-6 min-w-[200px] text-xs">
                    <div>
                      <span className="block text-[10px] uppercase font-extrabold text-zinc-400">To Whom (Recipient)</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 truncate block max-w-[140px]">
                        {donation.orphanageName || 'Open for Shelter Claim'}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="block text-[10px] uppercase font-extrabold text-zinc-400">When</span>
                      <span className="font-bold text-zinc-600 dark:text-zinc-300 font-mono flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3 text-zinc-400" /> {formatTimeAgo(donation.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
