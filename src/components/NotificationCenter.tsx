/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Notification } from '../types.js';
import { useAuth } from './AuthContext.js';
import { X, Bell, Check, Info, Award, AlertTriangle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'creation' | 'acceptance' | 'assignment' | 'delivery' | 'system';
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  triggerToast: (title: string, message: string, type: Toast['type']) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const refreshNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        // Filter notifications based on current user (Admin gets all, others get theirs)
        if (user) {
          if (user.role === 'admin') {
            setNotifications(data);
          } else {
            setNotifications(data.filter((n: Notification) => n.userId === user.id));
          }
        } else {
          setNotifications([]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    refreshNotifications();
    
    // Setup occasional poll to simulate other actors (e.g. orphanages claim, volunteer dispatch)
    const interval = setInterval(() => {
      if (user) {
        // Fetch current list as standard polling
        const oldLength = notifications.length;
        fetch('/api/notifications')
          .then(res => res.json())
          .then((data: Notification[]) => {
            const userNotifs = user.role === 'admin' ? data : data.filter(n => n.userId === user.id);
            if (userNotifs.length > oldLength) {
              // Highlight the brand new ones!
              const newItems = userNotifs.slice(0, userNotifs.length - oldLength);
              newItems.forEach(n => {
                triggerToast(n.title, n.message, n.type);
              });
              setNotifications(userNotifs);
            }
          });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [user, notifications.length]);

  const triggerToast = (title: string, message: string, type: Toast['type']) => {
    const id = 'toast_' + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, title, message, type }]);
    
    // Auto remove toast in 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const markAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      if (res.ok) {
        setNotifications(prev =>
          prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
        );
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Render toast notifications on top right of viewport
  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        triggerToast,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
      
      {/* Toast Overlay Container */}
      <div className="fixed top-20 right-4 z-[999] flex flex-col gap-3 w-full max-w-sm pointer-events-none md:right-8">
        <AnimatePresence>
          {toasts.map(toast => {
            const colors = {
              creation: 'border-l-emerald-500 text-emerald-900 bg-emerald-50 dark:bg-zinc-900 dark:text-emerald-100 dark:border-l-emerald-400',
              acceptance: 'border-l-indigo-500 text-indigo-900 bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-100 dark:border-l-indigo-400',
              assignment: 'border-l-amber-500 text-amber-900 bg-amber-50 dark:bg-zinc-900 dark:text-amber-100 dark:border-l-amber-400',
              delivery: 'border-l-sky-500 text-sky-900 bg-sky-50 dark:bg-zinc-900 dark:text-sky-100 dark:border-l-sky-400',
              system: 'border-l-zinc-500 text-zinc-900 bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-100 dark:border-l-zinc-400',
            };
            
            const icons = {
              creation: <Check className="w-5 h-5 text-emerald-500" />,
              acceptance: <Award className="w-5 h-5 text-indigo-500" />,
              assignment: <Info className="w-5 h-5 text-amber-500" />,
              delivery: <Check className="w-5 h-5 text-sky-500" />,
              system: <Bell className="w-5 h-5 text-zinc-500" />,
            };

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className={`p-4 rounded-xl shadow-lg border-l-4 flex items-start gap-3 pointer-events-auto backdrop-blur-md ${colors[toast.type]}`}
              >
                <div className="mt-0.5">{icons[toast.type]}</div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm leading-tight">{toast.title}</h4>
                  <p className="text-xs mt-1 text-zinc-600 dark:text-zinc-300 leading-snug">
                    {toast.message}
                  </p>
                </div>
                <button
                  onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
