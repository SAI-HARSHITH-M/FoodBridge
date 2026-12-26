/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext.js';
import { ThemeProvider, useTheme } from './components/ThemeContext.js';
import { NotificationProvider, useNotifications } from './components/NotificationCenter.js';
import { FoodBridgeLogo } from './components/Icons.js';
import LandingPage from './components/LandingPage.js';
import Dashboard from './components/Dashboard.js';
import LoginModal from './components/LoginModal.js';
import { 
  Sun, Moon, Bell, LogIn, LogOut, Check, Menu, X, 
  Instagram, Youtube, Facebook, Mail, Phone, MapPin, Sparkles, User, HelpCircle 
} from 'lucide-react';

function Header({ currentTab, setCurrentTab }: { currentTab: string; setCurrentTab: (tab: string) => void }) {
  const { theme, toggleTheme } = useTheme();
  const { user, login, logout, setShowLoginModal } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const [showDrawerMenu, setShowDrawerMenu] = useState(false);

  const handleQuickLogin = async (email: string) => {
    const ok = await login(email);
    if (ok) {
      setShowLoginModal(false);
    }
  };

  const handleNavClick = (sectionId: string, isTab: boolean = false) => {
    setShowDrawerMenu(false);
    if (isTab) {
      setCurrentTab(sectionId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentTab('home');
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        [50, 150, 300, 600].forEach((delay) => {
          setTimeout(() => {
            const retryEl = document.getElementById(sectionId);
            if (retryEl) {
              retryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, delay);
        });
      }
    }
  };

  return (
    <>
      <header className="sticky top-0 z-[100] w-full bg-white/30 dark:bg-black/20 backdrop-blur-xl border-b border-white/20 dark:border-white/10 select-none text-zinc-800 dark:text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* LOGO AND BRAND */}
          <div 
            onClick={() => handleNavClick('home', true)}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer group shrink-0"
          >
            <div className="sm:block hidden">
              <FoodBridgeLogo size={42} />
            </div>
            <div className="block sm:hidden">
              <FoodBridgeLogo size={32} />
            </div>
            <div className="text-left leading-none">
              <h1 className="text-sm sm:text-lg font-black tracking-tight font-sans text-zinc-900 dark:text-white leading-none">
                Food<span className="text-emerald-500">Bridge</span>
              </h1>
              <p className="text-[8px] sm:text-[9px] text-zinc-400 font-medium tracking-wide mt-0.5">Surplus logistics</p>
            </div>
          </div>

          {/* DESKTOP NAVIGATION MENU ITEMS */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-zinc-600 dark:text-zinc-200">
            <button onClick={() => handleNavClick('home', true)} className={`hover:text-emerald-500 cursor-pointer transition-colors ${currentTab === 'home' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-zinc-655 dark:text-zinc-300'}`}>Home</button>
            <button onClick={() => handleNavClick('about-sec')} className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors">About Us</button>
            <button onClick={() => handleNavClick('how-it-works-sec')} className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors">How It Works</button>
            <button onClick={() => { if (!user) { setShowLoginModal(true); } else { setCurrentTab('dashboard'); } }} className={`hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors ${currentTab === 'dashboard' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-zinc-655 dark:text-zinc-300'}`}>Donate Food & Goods</button>
            <button onClick={() => { if (!user) { handleQuickLogin('alex@volunteer.com'); setCurrentTab('dashboard'); } else { setCurrentTab('dashboard'); } }} className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors">Volunteer</button>
            <button onClick={() => { if (!user) { handleQuickLogin('salvationshelter@orphanage.org'); setCurrentTab('dashboard'); } else { setCurrentTab('dashboard'); } }} className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors">Orphanages</button>
            <button onClick={() => handleNavClick('leaderboard-sec')} className="hover:text-emerald-500 dark:hover:text-emerald-400 cursor-pointer transition-colors">Top Donors</button>
          </nav>

          {/* RIGHT CONTROLS */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            
            {/* DARK TOGGLE */}
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-all cursor-pointer"
              id="theme-toggler-btn"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* NOTIFICATION LOG DROPDOWN */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                  className="p-1.5 sm:p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-all cursor-pointer relative"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 sm:top-1.5 right-1 sm:right-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-orange-500 text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Overlay Panel */}
                {showNotificationsMenu && (
                  <div className="absolute right-0 mt-2.5 w-80 bg-white/70 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/30 dark:border-white/10 rounded-2xl shadow-xl z-50 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/15 dark:border-white/10 pb-2">
                      <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">Historical Notices</span>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-[10px] text-emerald-500 dark:text-emerald-400 font-bold hover:underline"
                        >
                          Mark All as Read
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-[11px] text-zinc-400 text-center py-6">All caught up! No recent status signals.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={() => { markAsRead(notif.id); setShowNotificationsMenu(false); setCurrentTab('dashboard'); }}
                            className={`p-2.5 rounded-xl text-left border cursor-pointer transition-all ${
                              notif.isRead 
                                ? 'bg-white/20 border-white/15 dark:bg-white/5 dark:border-white/5' 
                                : 'bg-emerald-500/10 border-emerald-300/30'
                            }`}
                          >
                            <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1 leading-tight">{notif.title}</h4>
                            <p className="text-[10px] text-zinc-500 mt-1 dark:text-zinc-400 leading-snug">{notif.message}</p>
                            <span className="text-[8px] text-zinc-400 block mt-1">{new Date(notif.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* GOOGLE SIGN IN OR ACCOUNT PROFILE */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2.5 bg-white/30 dark:bg-white/5 border border-white/20 dark:border-white/10 p-1.5 pr-3.5 rounded-xl select-none">
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 rounded-lg object-cover"
                />
                <div className="text-left font-sans leading-none">
                  <span className="text-[10px] font-black text-zinc-800 dark:text-zinc-200 truncate max-w-[80px] block">{user.name}</span>
                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wide block mt-0.5">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="ml-2 p-1 text-zinc-400 hover:text-rose-500 rounded-lg"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-2.5 py-1.5 sm:px-4 sm:py-2 bg-zinc-905 dark:bg-white dark:text-zinc-900 bg-zinc-900 text-white font-bold text-[10px] sm:text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-1.5 shadow"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-500" />
                <span>Sign In</span>
              </button>
            )}

            {/* MOBILE DRAWER TOGGLE */}
            <button
              onClick={() => setShowDrawerMenu(!showDrawerMenu)}
              className="lg:hidden p-1.5 sm:p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl cursor-pointer"
            >
              {showDrawerMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER MENU */}
        {showDrawerMenu && (
          <div className="lg:hidden p-4 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-t border-white/20 dark:border-white/10 space-y-3 flex flex-col text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase select-none">
            <button onClick={() => handleNavClick('home', true)} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">Home</button>
            <button onClick={() => handleNavClick('about-sec')} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">About Us</button>
            <button onClick={() => handleNavClick('how-it-works-sec')} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">How It Works</button>
            <button onClick={() => { setShowDrawerMenu(false); if (!user) { setShowLoginModal(true); } else { setCurrentTab('dashboard'); } }} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">Donate Food & Goods</button>
            <button onClick={() => { setShowDrawerMenu(false); if (!user) { handleQuickLogin('alex@volunteer.com'); setCurrentTab('dashboard'); } else { setCurrentTab('dashboard'); } }} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">Volunteer</button>
            <button onClick={() => { setShowDrawerMenu(false); if (!user) { handleQuickLogin('salvationshelter@orphanage.org'); setCurrentTab('dashboard'); } else { setCurrentTab('dashboard'); } }} className="py-2.5 border-b border-zinc-50 dark:border-zinc-900 text-left cursor-pointer">Orphanages</button>
            <button onClick={() => handleNavClick('leaderboard-sec')} className="py-2.5 text-left cursor-pointer">Top Donors</button>
            
            {user && (
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 truncate">Agent logged as: {user.name}</span>
                <button onClick={logout} className="text-rose-500 font-bold uppercase text-[10px]">Log out</button>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}

function MainLayout() {
  const [currentTab, setCurrentTab] = useState('home');
  const { user, setShowLoginModal } = useAuth();

  const handleStartNavigation = (roleHint?: string) => {
    if (!user) {
      setShowLoginModal(true);
    } else {
      setCurrentTab('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCustomNavigateFromLanding = (sectionId: string) => {
    setCurrentTab('home');
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      [50, 150, 300, 600].forEach((delay) => {
        setTimeout(() => {
          const retryEl = document.getElementById(sectionId);
          if (retryEl) {
            retryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, delay);
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-tr from-[#eceff4] via-[#fdeff4] to-[#f3f7f9] dark:from-[#11131c] dark:via-[#261523] dark:to-[#3e2335] text-zinc-900 dark:text-white transition-all duration-500" id="main-application-frame">
      <Header currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <LoginModal />

      {/* Main Content Arena */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentTab === 'home' ? (
          <LandingPage onStartAction={handleStartNavigation} onNavigateSection={handleCustomNavigateFromLanding} />
        ) : (
          <Dashboard />
        )}
      </main>

      {/* PROFESSIONAL FOOTER */}
      <footer className="bg-white/40 dark:bg-zinc-950/20 backdrop-blur-xl border-t border-black/5 dark:border-white/10 py-12 select-none" id="footer-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 Brand */}
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-2 group">
              <FoodBridgeLogo size={36} />
              <div className="text-left leading-none">
                <span className="text-base font-black tracking-tight text-zinc-900 dark:text-white">FoodBridge</span>
                <p className="text-[9px] text-zinc-400 font-medium mt-0.5">Surplus logistics</p>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              "Connecting Surplus Food with Empty Plates"<br/>
              A social-impact logistics registry tying verified hotels, drivers, and shelters.
            </p>
            <div className="flex gap-3 text-zinc-400">
              <a href="https://www.instagram.com/food_bridge2026" referrerPolicy="no-referrer" target="_blank" className="hover:text-emerald-500 transition-colors" title="Instagram"><Instagram className="w-5 h-5" /></a>
              <a href="https://youtube.com/@foodbridge-m1q?si=0ycw126SR9F5JJJ0" referrerPolicy="no-referrer" target="_blank" className="hover:text-emerald-500 transition-colors" title="YouTube"><Youtube className="w-5 h-5" /></a>
              <a href="https://www.facebook.com/foodsBridge" referrerPolicy="no-referrer" target="_blank" className="hover:text-emerald-500 transition-colors" title="Facebook"><Facebook className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Col 2 Quick links */}
          <div className="space-y-4 text-left">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">Core Indexes</h4>
            <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-2">
              <li><button onClick={() => handleNavClickInApp('home', true)} className="hover:text-emerald-500 hover:underline cursor-pointer">Home</button></li>
              <li><button onClick={() => handleStartNavigation()} className="hover:text-emerald-500 hover:underline cursor-pointer">Donate Surplus</button></li>
              <li><button onClick={() => handleStartNavigation('volunteer')} className="hover:text-emerald-500 hover:underline cursor-pointer">Volunteer Drivers</button></li>
              <li><button onClick={() => handleCustomNavigateFromLanding('about-sec')} className="hover:text-emerald-500 hover:underline cursor-pointer">About Mission</button></li>
            </ul>
          </div>

          {/* Col 3 Contact info */}
          <div className="space-y-4 text-left">
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">Contact Details</h4>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-2 leading-loose">
              <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-zinc-400 shrink-0" /> foodbridgeorg@gmail.com</span>
              <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-zinc-400 shrink-0" /> +91 8985284209</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-zinc-400 shrink-0" /> G.Pulla Reddy Engineering College, Kurnool</span>
            </div>
          </div>

          {/* Col 4 Guidelines info */}
          <div className="p-4 bg-emerald-50/40 border border-emerald-100 rounded-xl space-y-2 text-left dark:bg-emerald-950/10 dark:border-emerald-900 shrink-0 h-fit">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest flex items-center gap-1 dark:text-emerald-400">
              <Sparkles className="w-4 h-4 text-orange-500" /> Hygienic Standards
            </span>
            <p className="text-[10px] leading-relaxed text-emerald-800 dark:text-emerald-400 leading-normal">
              FoodBridge coordinates cold food-grade transport compliance. All hotel batches are thermochemically checked prior to physical deliver.
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-zinc-150 dark:border-zinc-900 mt-10 pt-5 text-center text-[11px] text-zinc-400">
          <p>© {new Date().getFullYear()} FoodBridge. "Connecting Surplus Food with Empty Plates". All Rights Reserved • Developed for Social Change and Sustainable Food Systems.</p>
        </div>
      </footer>
    </div>
  );

  function handleNavClickInApp(sectionId: string, isTab: boolean = false) {
    if (isTab) {
      setCurrentTab(sectionId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentTab('home');
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        [50, 150, 300, 600].forEach((delay) => {
          setTimeout(() => {
            const retryEl = document.getElementById(sectionId);
            if (retryEl) {
              retryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, delay);
        });
      }
    }
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <MainLayout />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
