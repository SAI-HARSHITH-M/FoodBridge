/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Donation, DonationStatus, User, Notification, AppStats, LatLng, UserRole } from './src/types.js';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

function cleanEnvVar(val?: string): string {
  if (!val) return '';
  let cleaned = val.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  return cleaned;
}

function normalizeSupabaseUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let url = cleanEnvVar(rawUrl);
  // Strip trailing slashes
  url = url.replace(/\/+$/, '');
  // Strip /rest/v1 suffix if pasted REST API URL
  url = url.replace(/\/rest\/v1\/?$/i, '');
  url = url.replace(/\/+$/, '');
  if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return url;
}

let runtimeOverrideUrl = '';
let runtimeOverrideKey = '';

function getSupabaseConfig() {
  try {
    dotenv.config({ override: true });
  } catch (e) {
    // Ignore dotenv re-read errors
  }

  const urlKeys = ['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'VITE_SUPABASE_URL', 'REACT_APP_SUPABASE_URL', 'SUPABASE_PROJECT_URL'];
  let url = normalizeSupabaseUrl(runtimeOverrideUrl);
  let isUrlProvided = !!runtimeOverrideUrl;

  if (!url) {
    for (const k of urlKeys) {
      const v = normalizeSupabaseUrl(process.env[k] || '');
      if (v && v !== 'https://your-project.supabase.co' && !v.includes('your-project')) {
        url = v;
        isUrlProvided = true;
        break;
      }
    }
  }

  if (!url) {
    url = 'https://dngsnlpgixxwqjprbhwq.supabase.co';
  }

  const keyKeys = [
    'SUPABASE_KEY',
    'SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_SERVICE_KEY',
    'SUPABASE_SECRET_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_KEY',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'VITE_SUPABASE_KEY',
    'REACT_APP_SUPABASE_ANON_KEY',
    'REACT_APP_SUPABASE_KEY'
  ];
  let key = cleanEnvVar(runtimeOverrideKey);
  let isKeyProvided = !!runtimeOverrideKey;

  if (!key) {
    for (const k of keyKeys) {
      const v = cleanEnvVar(process.env[k]);
      if (v && v !== 'your-supabase-key' && !v.includes('your_jwt_key') && !v.includes('your-key')) {
        key = v;
        isKeyProvided = true;
        break;
      }
    }
  }

  if (!key) {
    key = 'sb_publishable__xatZ275Z-Dc4XPMDCcc3g_gGQILt9h';
  }

  return { url, key, isUrlProvided, isKeyProvided };
}

let activeSupabaseClient: any = null;
let lastUrl = '';
let lastKey = '';

function getSupabaseClient() {
  const config = getSupabaseConfig();
  if (!activeSupabaseClient || lastUrl !== config.url || lastKey !== config.key) {
    try {
      activeSupabaseClient = createClient(config.url, config.key);
      lastUrl = config.url;
      lastKey = config.key;
      console.log('Supabase Client initialized with URL:', config.url, '| Custom key provided:', config.isKeyProvided);
    } catch (e) {
      console.error('Failed to create Supabase client:', e);
    }
  }
  return activeSupabaseClient;
}

// Global helper to safely perform operations against Supabase
async function saveUserToSupabase(user: User) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('users').upsert({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      address: user.address,
      avatar_url: user.avatarUrl,
      is_verified: user.isVerified,
      organization_details: user.organizationDetails ? JSON.stringify(user.organizationDetails) : null,
      restaurant_details: user.restaurantDetails ? JSON.stringify(user.restaurantDetails) : null,
      volunteer_details: user.volunteerDetails ? JSON.stringify(user.volunteerDetails) : null,
      created_at: new Date().toISOString()
    });
    if (error) {
      console.warn('Error saving user to Supabase:', error.message);
    } else {
      console.log(`Synced user ${user.id} (${user.name}) to Supabase.`);
    }
  } catch (e) {
    console.error('Failed to save user to Supabase:', e);
  }
}

async function deleteUserFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) {
      console.warn('Error deleting user from Supabase:', error.message);
    } else {
      console.log(`Deleted user ${id} from Supabase.`);
    }
  } catch (e) {
    console.error('Failed to delete user from Supabase:', e);
  }
}

async function saveDonationToSupabase(donation: Donation) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('donations').upsert({
      id: donation.id,
      food_name: donation.foodName,
      food_category: donation.foodCategory,
      is_veg: donation.isVeg,
      quantity: donation.quantity,
      serves_people: donation.servesPeople,
      prep_time: donation.prepTime,
      expiry_time: donation.expiryTime,
      pickup_address: donation.pickupAddress,
      phone_number: donation.phoneNumber,
      image_url: donation.imageUrl,
      notes: donation.notes,
      donor_id: donation.donorId,
      donor_name: donation.donorName,
      donor_type: donation.donorType,
      status: donation.status,
      orphanage_id: donation.orphanageId || null,
      orphanage_name: donation.orphanageName || null,
      volunteer_id: donation.volunteerId || null,
      volunteer_name: donation.volunteerName || null,
      donation_type: donation.donationType || 'food',
      coordinates: donation.coordinates ? JSON.stringify(donation.coordinates) : null,
      created_at: donation.createdAt || new Date().toISOString()
    });
    if (error) {
      console.warn('Error saving donation to Supabase:', error.message);
    } else {
      console.log(`Synced donation ${donation.id} ("${donation.foodName}") to Supabase.`);
    }
  } catch (e) {
    console.error('Failed to save donation to Supabase:', e);
  }
}

async function deleteDonationFromSupabase(id: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('donations').delete().eq('id', id);
    if (error) {
      console.warn('Error deleting donation from Supabase:', error.message);
    } else {
      console.log(`Deleted donation ${id} from Supabase.`);
    }
  } catch (e) {
    console.error('Failed to delete donation from Supabase:', e);
  }
}

async function saveNotificationToSupabase(notification: Notification) {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    const { error } = await supabase.from('notifications').upsert({
      id: notification.id,
      user_id: notification.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      is_read: notification.isRead,
      donation_id: notification.donationId || null,
      created_at: notification.createdAt || new Date().toISOString()
    });
    if (error) {
      console.warn('Error saving notification to Supabase:', error.message);
    } else {
      console.log(`Synced notification ${notification.id} to Supabase.`);
    }
  } catch (e) {
    console.error('Failed to save notification to Supabase:', e);
  }
}

async function loadFromSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  console.log('Attempting to populate in-memory datasets from Supabase tables...');
  try {
    // 1. Users
    const { data: dbUsers, error: usersError } = await supabase.from('users').select('*');
    if (usersError) {
      console.warn('Could not read users from Supabase table. Error:', usersError.message);
    } else if (dbUsers && dbUsers.length > 0) {
      console.log(`Fetched ${dbUsers.length} users from Supabase.`);
      dbUsers.forEach((dbUser: any) => {
        const mappedUser: User = {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role as UserRole,
          phone: dbUser.phone,
          address: dbUser.address,
          avatarUrl: dbUser.avatar_url || dbUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          isVerified: dbUser.is_verified ?? dbUser.isVerified ?? true,
          organizationDetails: dbUser.organization_details ? (typeof dbUser.organization_details === 'string' ? JSON.parse(dbUser.organization_details) : dbUser.organization_details) : undefined,
          restaurantDetails: dbUser.restaurant_details ? (typeof dbUser.restaurant_details === 'string' ? JSON.parse(dbUser.restaurant_details) : dbUser.restaurant_details) : undefined,
          volunteerDetails: dbUser.volunteer_details ? (typeof dbUser.volunteer_details === 'string' ? JSON.parse(dbUser.volunteer_details) : dbUser.volunteer_details) : undefined,
        };
        const idx = USERS.findIndex(u => u.id === mappedUser.id);
        if (idx !== -1) {
          USERS[idx] = mappedUser;
        } else {
          USERS.push(mappedUser);
        }
      });
    } else if (dbUsers && dbUsers.length === 0) {
      console.log('Supabase users table is empty. Auto-seeding initial users to Supabase...');
      for (const u of USERS) {
        await saveUserToSupabase(u);
      }
    }

    // 2. Donations
    const { data: dbDonations, error: donationsError } = await supabase.from('donations').select('*');
    if (donationsError) {
      console.warn('Could not read donations from Supabase table. Error:', donationsError.message);
    } else if (dbDonations && dbDonations.length > 0) {
      console.log(`Fetched ${dbDonations.length} donations from Supabase.`);
      const mappedDonations = dbDonations.map((dbDonation: any) => {
        return {
          id: dbDonation.id,
          foodName: dbDonation.food_name || dbDonation.foodName,
          foodCategory: dbDonation.food_category || dbDonation.foodCategory,
          isVeg: dbDonation.is_veg ?? dbDonation.isVeg,
          quantity: dbDonation.quantity,
          servesPeople: dbDonation.serves_people ?? dbDonation.servesPeople ?? 5,
          prepTime: dbDonation.prep_time || dbDonation.prepTime,
          expiryTime: dbDonation.expiry_time || dbDonation.expiryTime,
          pickupAddress: dbDonation.pickup_address || dbDonation.pickupAddress,
          phoneNumber: dbDonation.phone_number || dbDonation.phoneNumber,
          imageUrl: dbDonation.image_url || dbDonation.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
          notes: dbDonation.notes || '',
          donorId: dbDonation.donor_id || dbDonation.donorId,
          donorName: dbDonation.donor_name || dbDonation.donorName,
          donorType: dbDonation.donor_type || dbDonation.donorType,
          status: dbDonation.status as DonationStatus,
          orphanageId: dbDonation.orphanage_id || dbDonation.orphanageId,
          orphanageName: dbDonation.orphanage_name || dbDonation.orphanageName,
          volunteerId: dbDonation.volunteer_id || dbDonation.volunteerId,
          volunteerName: dbDonation.volunteer_name || dbDonation.volunteerName,
          createdAt: dbDonation.created_at || dbDonation.createdAt,
          donationType: dbDonation.donation_type || dbDonation.donationType || 'food',
          coordinates: dbDonation.coordinates ? (typeof dbDonation.coordinates === 'string' ? JSON.parse(dbDonation.coordinates) : dbDonation.coordinates) : { lat: 40.75, lng: -73.98 },
        } as Donation;
      });
      DONATIONS = mappedDonations;
    } else if (dbDonations && dbDonations.length === 0) {
      console.log('Supabase donations table is empty. Auto-seeding initial donations to Supabase...');
      for (const d of DONATIONS) {
        await saveDonationToSupabase(d);
      }
    }

    // 3. Notifications
    const { data: dbNotifications, error: notificationsError } = await supabase.from('notifications').select('*');
    if (notificationsError) {
      console.warn('Could not read notifications from Supabase table. Error:', notificationsError.message);
    } else if (dbNotifications && dbNotifications.length > 0) {
      console.log(`Fetched ${dbNotifications.length} notifications from Supabase.`);
      const mappedNotifications = dbNotifications.map((dbNotification: any) => {
        return {
          id: dbNotification.id,
          userId: dbNotification.user_id || dbNotification.userId,
          title: dbNotification.title,
          message: dbNotification.message,
          type: dbNotification.type,
          isRead: dbNotification.is_read ?? dbNotification.isRead ?? false,
          createdAt: dbNotification.created_at || dbNotification.createdAt,
          donationId: dbNotification.donation_id || dbNotification.donationId,
        } as Notification;
      });
      NOTIFICATIONS = mappedNotifications;
    } else if (dbNotifications && dbNotifications.length === 0) {
      console.log('Supabase notifications table is empty. Auto-seeding initial notifications to Supabase...');
      for (const n of NOTIFICATIONS) {
        await saveNotificationToSupabase(n);
      }
    }
  } catch (error) {
    console.error('Critical load failure from Supabase:', error);
  }
}

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database Store
const USERS: User[] = [
  {
    id: 'usr_admin',
    email: 'admin@foodbridge.org',
    name: 'Ethan Vance',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    role: 'admin',
    isVerified: true,
    phone: '+91 8985284209',
    address: 'G.Pulla Reddy Engineering College, Kurnool',
  },
  {
    id: 'usr_rest_greenbites',
    email: 'greenbites@restaurant.com',
    name: 'Green Bites Bistro',
    avatarUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=150',
    role: 'restaurant',
    isVerified: true,
    phone: '+1 (555) 234-5678',
    address: '425 Park Avenue, New York, NY 10022',
    restaurantDetails: {
      cuisineType: 'Healthy Salads & Bowls',
      operatingHours: '08:00 AM - 10:00 PM',
      rating: 4.8,
    },
  },
  {
    id: 'usr_rest_harvest',
    email: 'harvest@restaurant.com',
    name: 'The Harvest Grill',
    avatarUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=150',
    role: 'restaurant',
    isVerified: true,
    phone: '+1 (555) 876-5432',
    address: '150 West 47th St, New York, NY 10036',
    restaurantDetails: {
      cuisineType: 'Continental & Buffet',
      operatingHours: '11:00 AM - 11:00 PM',
      rating: 4.5,
    },
  },
  {
    id: 'usr_orph_salvation',
    email: 'salvationshelter@orphanage.org',
    name: 'Salvation Shelter',
    avatarUrl: 'https://images.unsplash.com/photo-1511949860663-92c5c57d48a7?w=150',
    role: 'orphanage',
    isVerified: true,
    phone: '+1 (555) 345-6789',
    address: '812 East 9th St, New York, NY 10009',
    organizationDetails: {
      childrenCount: 45,
      capacity: 60,
      verificationDocument: 'NY-HO-81209-V',
    },
  },
  {
    id: 'usr_orph_hope',
    email: 'hopehouse@orphanage.org',
    name: "Hope House Children's Home",
    avatarUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=150',
    role: 'orphanage',
    isVerified: true,
    phone: '+1 (555) 456-7890',
    address: '122 East 109th St, New York, NY 10029',
    organizationDetails: {
      childrenCount: 28,
      capacity: 35,
      verificationDocument: 'NY-HH-12229-V',
    },
  },
  {
    id: 'usr_orph_saintjude',
    email: 'stjude@orphanage.org',
    name: 'Saint Jude Care Center',
    avatarUrl: 'https://images.unsplash.com/photo-1482235225574-c32690365890?w=150',
    role: 'orphanage',
    isVerified: false, // For admin testing!
    phone: '+1 (555) 678-1234',
    address: '530 West 133rd St, New York, NY 10027',
    organizationDetails: {
      childrenCount: 52,
      capacity: 80,
      verificationDocument: 'NY-SJ-53027-PENDING',
    },
  },
  {
    id: 'usr_vol_alex',
    email: 'alex@volunteer.com',
    name: 'Alex Mercer',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    role: 'volunteer',
    isVerified: true,
    phone: '+1 (555) 901-2345',
    address: '210 West 14th St, New York, NY 10011',
    volunteerDetails: {
      vehicleType: 'bike',
      rating: 4.9,
      completedDeliveriesCount: 34,
      volunteerHours: 52,
    },
  },
  {
    id: 'usr_vol_sarah',
    email: 'sarah@volunteer.com',
    name: 'Samuel Jenkins',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    role: 'volunteer',
    isVerified: true,
    phone: '+1 (555) 890-1234',
    address: '380 Lexington Avenue, New York, NY 10174',
    volunteerDetails: {
      vehicleType: 'car',
      rating: 4.7,
      completedDeliveriesCount: 18,
      volunteerHours: 32,
    },
  },
  {
    id: 'usr_donor_jane',
    email: 'jane@donor.com',
    name: 'John Doe',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    role: 'donor',
    isVerified: true,
    phone: '+1 (555) 555-0199',
    address: '730 5th Ave, New York, NY 10019',
  }
];

// Helper to get coordinates
const USER_COORDINATES: Record<string, LatLng> = {
  usr_rest_greenbites: { lat: 40.7614, lng: -73.9718 }, // Midtown (Park Ave)
  usr_rest_harvest: { lat: 40.7590, lng: -73.9845 },    // Times Square (47th St)
  usr_orph_salvation: { lat: 40.7246, lng: -73.9785 },  // Alphabet City / East Village (9th St)
  usr_orph_hope: { lat: 40.7942, lng: -73.9431 },       // East Harlem (109th St)
  usr_orph_saintjude: { lat: 40.8175, lng: -73.9531 },  // West Harlem (133rd St)
  usr_vol_alex: { lat: 40.7380, lng: -74.0010 },        // Chelsea/West Village (14th St)
  usr_vol_sarah: { lat: 40.7523, lng: -73.9754 },       // Grand Central (Lexington Ave)
  usr_donor_jane: { lat: 40.7628, lng: -73.9730 },      // Near Central Park S
};

// Initial Donations State
let DONATIONS: Donation[] = [
  {
    id: 'don_1',
    foodName: 'Mixed Salad Trays & Steamed Rice',
    foodCategory: 'Cooked Meals',
    isVeg: true,
    quantity: '15 Servings',
    servesPeople: 15,
    prepTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // 2 hours ago
    expiryTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),  // 4 hours remaining
    pickupAddress: '425 Park Avenue, New York, NY 10022',
    phoneNumber: '+1 (555) 234-5678',
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600',
    notes: 'Freshly packed organic vegetables and jasmine rice. Stored in thermals.',
    donorId: 'usr_rest_greenbites',
    donorName: 'Green Bites Bistro',
    donorType: 'restaurant',
    status: 'posted',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_rest_greenbites,
  },
  {
    id: 'don_2',
    foodName: 'Gourmet Beef Stew and Baguettes',
    foodCategory: 'Cooked Meals',
    isVeg: false,
    quantity: '35 Servings',
    servesPeople: 35,
    prepTime: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), // 4 hours ago
    expiryTime: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),  // 2 hours remaining
    pickupAddress: '150 West 47th St, New York, NY 10036',
    phoneNumber: '+1 (555) 876-5432',
    imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600',
    notes: 'Premium beef cuts combined with hearty root vegetables. Includes 10 fresh bread loaves.',
    donorId: 'usr_rest_harvest',
    donorName: 'The Harvest Grill',
    donorType: 'restaurant',
    status: 'accepted',
    orphanageId: 'usr_orph_salvation',
    orphanageName: 'Salvation Shelter',
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_rest_harvest,
  },
  {
    id: 'don_3',
    foodName: 'Fresh Artisanal Sourdough & Croissants',
    foodCategory: 'Bakery',
    isVeg: true,
    quantity: '12 kg',
    servesPeople: 40,
    prepTime: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), // 24 hours
    pickupAddress: '730 5th Ave, New York, NY 10019',
    phoneNumber: '+1 (555) 555-0199',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
    notes: 'Assorted baked goods from morning service.',
    donorId: 'usr_donor_jane',
    donorName: 'John Doe',
    donorType: 'individual',
    status: 'completed',
    orphanageId: 'usr_orph_hope',
    orphanageName: "Hope House Children's Home",
    volunteerId: 'usr_vol_alex',
    volunteerName: 'Alex Mercer',
    createdAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_donor_jane,
    donationType: 'food',
  },
  {
    id: 'don_4',
    foodName: 'Wholesome Pasta & Lentil Soup',
    foodCategory: 'Cooked Meals',
    isVeg: true,
    quantity: '18 Servings',
    servesPeople: 18,
    prepTime: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
    pickupAddress: '425 Park Avenue, New York, NY 10022',
    phoneNumber: '+1 (555) 234-5678',
    imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=600',
    notes: 'Rich tomato lentil soup paired with boiled penne. Separately packed.',
    donorId: 'usr_rest_greenbites',
    donorName: 'Green Bites Bistro',
    donorType: 'restaurant',
    status: 'volunteer_assigned',
    orphanageId: 'usr_orph_hope',
    orphanageName: "Hope House Children's Home",
    volunteerId: 'usr_vol_sarah',
    volunteerName: 'Sarah Jenkins',
    createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_rest_greenbites,
    donationType: 'food',
  },
  {
    id: 'don_5',
    foodName: 'Assorted Kids Winter Coats & Sweaters',
    foodCategory: 'Clothing',
    isVeg: true,
    quantity: '25 Items',
    servesPeople: 25,
    prepTime: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    pickupAddress: '730 5th Ave, New York, NY 10019',
    phoneNumber: '+1 (555) 555-0199',
    imageUrl: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600',
    notes: 'A collection of freshly dry-cleaned thermal jackets and knitted pullovers for kids aged 5-12.',
    donorId: 'usr_donor_jane',
    donorName: 'John Doe',
    donorType: 'individual',
    status: 'posted',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_donor_jane,
    donationType: 'essentials',
  },
  {
    id: 'don_6',
    foodName: 'Primary School Textbooks & Reading Books',
    foodCategory: 'Books & School Supplies',
    isVeg: true,
    quantity: '4 Boxes',
    servesPeople: 15,
    prepTime: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    pickupAddress: '425 Park Avenue, New York, NY 10022',
    phoneNumber: '+1 (555) 234-5678',
    imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600',
    notes: 'Grade 1 to 5 storybooks, math puzzles, clean sketchbooks, and colorful pencil packs.',
    donorId: 'usr_rest_greenbites',
    donorName: 'Green Bites Bistro',
    donorType: 'restaurant',
    status: 'posted',
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_rest_greenbites,
    donationType: 'essentials',
  },
  {
    id: 'don_7',
    foodName: 'Building Blocks & Educational Toys Set',
    foodCategory: 'Toys & Play Kits',
    isVeg: true,
    quantity: '30 Toy Sets',
    servesPeople: 30,
    prepTime: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
    pickupAddress: '150 West 47th St, New York, NY 10036',
    phoneNumber: '+1 (555) 876-5432',
    imageUrl: 'https://images.unsplash.com/photo-1566454825485-6923f5174511?w=600',
    notes: 'Brand new wooden puzzles, LEGO kits, and plush teddy bears for orphanages.',
    donorId: 'usr_rest_harvest',
    donorName: 'The Harvest Grill',
    donorType: 'restaurant',
    status: 'completed',
    orphanageId: 'usr_orph_salvation',
    orphanageName: 'Salvation Shelter',
    volunteerId: 'usr_vol_alex',
    volunteerName: 'Alex Mercer',
    createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_rest_harvest,
    donationType: 'essentials',
  },
  {
    id: 'don_8',
    foodName: 'Infant Warm Blankets & Clothes Bundles',
    foodCategory: 'Clothing',
    isVeg: true,
    quantity: '18 Bundles',
    servesPeople: 18,
    prepTime: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    expiryTime: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
    pickupAddress: '730 5th Ave, New York, NY 10019',
    phoneNumber: '+1 (555) 555-0199',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600',
    notes: 'Sanitized baby blankets, fleece onesies, and toddler booties.',
    donorId: 'usr_donor_jane',
    donorName: 'John Doe',
    donorType: 'individual',
    status: 'delivered',
    orphanageId: 'usr_orph_saintjude',
    orphanageName: 'Saint Jude Care Center',
    volunteerId: 'usr_vol_sarah',
    volunteerName: 'Sarah Jenkins',
    createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    coordinates: USER_COORDINATES.usr_donor_jane,
    donationType: 'essentials',
  }
];

// Initial Notifications Store
let NOTIFICATIONS: Notification[] = [
  {
    id: 'not_1',
    userId: 'usr_admin',
    title: 'New Donation Posted',
    message: 'Green Bites Bistro has just listed "Mixed Salad Trays & Steamed Rice" (15 serves).',
    type: 'creation',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    isRead: false,
    donationId: 'don_1',
  },
  {
    id: 'not_2',
    userId: 'usr_orph_salvation',
    title: 'Donation Matched',
    message: 'We have matching surplus food from "The Harvest Grill". Click to coordinate courier.',
    type: 'acceptance',
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    isRead: false,
    donationId: 'don_2',
  },
  {
    id: 'not_3',
    userId: 'usr_vol_sarah',
    title: 'Delivery Task Assigned',
    message: 'You have been assigned to pick up "Wholesome Pasta & Lentil Soup" from Green Bites Bistro.',
    type: 'assignment',
    createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    isRead: false,
    donationId: 'don_4',
  },
];

// Helper: Calculate Euclidean Distance (simulated in km)
function calculateDistanceInKm(coord1: LatLng, coord2: LatLng): number {
  const dLat = coord1.lat - coord2.lat;
  const dLng = coord1.lng - coord2.lng;
  // Approximation of distance in km (1 degree lat = 111km, 1 degree lng = 111km * cos(lat))
  const latFactor = 111;
  const lngFactor = 111 * Math.cos((coord1.lat * Math.PI) / 180);
  return Number(Math.sqrt(Math.pow(dLat * latFactor, 2) + Math.pow(dLng * lngFactor, 2)).toFixed(2));
}

// ---------------- SMART DONATION MATCHING ALGORITHM ----------------
// Evaluates best receiver orphanages relative to a given donation.
function computeSmartMatchesForDonation(donation: Donation) {
  // Get list of active verified orphanages
  const activeOrphanages = USERS.filter(u => u.role === 'orphanage' && u.isVerified);
  
  const matches = activeOrphanages.map(orph => {
    const orphCoords = USER_COORDINATES[orph.id] || { lat: 40.7128, lng: -74.0060 };
    const dist = calculateDistanceInKm(donation.coordinates, orphCoords);
    
    // 1. Distance Rating (max 50 points)
    // Closer is better. Score ranges from 0 to 50. Within 2km gets 50 points; declines as distance increases.
    const distanceScore = Math.max(0, Math.min(50, 50 - (dist * 4)));
    
    // 2. Capacity Match Rating (max 30 points)
    // Matches the number of children to the servesPeople value.
    // Perfect match if childrenCount is equal or slightly smaller than servesPeople.
    const childrenCount = orph.organizationDetails?.childrenCount || 30;
    const capacityRatio = donation.servesPeople / childrenCount;
    let capacityScore = 0;
    if (capacityRatio >= 0.8 && capacityRatio <= 1.2) {
      capacityScore = 30; // perfect size
    } else if (capacityRatio > 1.2 && capacityRatio <= 2) {
      capacityScore = 20; // surplus of food, can still distribute or save
    } else {
      capacityScore = Math.max(5, Math.min(15, 15 * capacityRatio)); // smaller food portion or massive food portion
    }

    // 3. Expiry Time Urgency boost (max 20 points)
    // If food expires in less than 3 hours, we give closer matches an extra score and penalize long distance.
    const expiryHrs = (new Date(donation.expiryTime).getTime() - Date.now()) / 3600000;
    let urgencyScore = 10;
    if (expiryHrs < 3) {
      if (dist < 4) {
        urgencyScore = 20; // high priority warning match!
      } else {
        urgencyScore = 2;   // too far to deliver safely before expiration!
      }
    } else if (expiryHrs > 12) {
      urgencyScore = 15; // highly stable delivery window
    }

    const totalScore = Math.round(distanceScore + capacityScore + urgencyScore);

    // Formulate a clean reasoning string
    let reasoning = `Located ${dist} km away. `;
    if (capacityRatio >= 0.8 && capacityRatio <= 1.2) {
      reasoning += `Perfect batch size for ${childrenCount} children. `;
    } else if (capacityRatio > 1.2) {
      reasoning += `Extra food can be stored for future meals. `;
    } else {
      reasoning += `Covers portion of their requirement (${donation.servesPeople}/${childrenCount} children). `;
    }

    if (expiryHrs < 3 && dist < 4) {
      reasoning += `🔴 CRITICAL: Spot match for safe, fast delivery!`;
    }

    return {
      orphanageId: orph.id,
      orphanageName: orph.name,
      distance: dist,
      childrenCount,
      score: totalScore,
      reasoning,
    };
  });

  // Sort descending by match score
  return matches.sort((a, b) => b.score - a.score);
}

// ---------------- AUTOMATIC VOLUNTEER ASSIGNMENT SYSTEM ----------------
// Finds the optimal volunteer based on:
// 1. Distance (nearest volunteer)
// 2. Availability (not engaged, or highest rating if multiple are near)
// 3. Vehicle efficiency relative to distance (e.g., foot/bike for close, car for far)
function assignOptimalVolunteerForDonation(donation: Donation): User | null {
  const volunteers = USERS.filter(u => u.role === 'volunteer' && u.isVerified);
  if (volunteers.length === 0) return null;

  // Let's check which volunteers are available
  // To avoid deadlock, if all are busy, we select the nearest anyway, but prioritize available ones.
  const activeTaskVolunteers = new Set(
    DONATIONS.filter(d => ['volunteer_assigned', 'picked_up', 'in_transit'].includes(d.status)).map(d => d.volunteerId)
  );

  const ratedVolunteers = volunteers.map(vol => {
    const volCoords = USER_COORDINATES[vol.id] || { lat: 40.7128, lng: -74.0060 };
    const dist = calculateDistanceInKm(donation.coordinates, volCoords);
    const isBusy = activeTaskVolunteers.has(vol.id);
    
    // Calculate a score: lower is primary match
    // Basic weight: Distance in km
    let score = dist;
    
    // Availability penalty: make busy volunteers less preferred but still selectable as backup
    if (isBusy) {
      score += 15.0; // 15km penalty
    }

    // Vehicle optimization:
    const vehicle = vol.volunteerDetails?.vehicleType || 'bike';
    if (dist < 2.0 && vehicle === 'bike') {
      score -= 1.0; // small boost for bikes in short ranges
    } else if (dist > 4.0 && vehicle === 'car') {
      score -= 2.0; // boost for cars in long ranges
    }

    // Rating boost (small tie-breaker)
    const rating = vol.volunteerDetails?.rating || 4.5;
    score -= (rating - 4.0) * 0.5;

    return {
      volunteer: vol,
      score,
      distance: dist,
      isBusy,
    };
  });

  // Sort ascending (lowest score is the best candidate)
  ratedVolunteers.sort((a, b) => a.score - b.score);
  return ratedVolunteers.length > 0 ? ratedVolunteers[0].volunteer : null;
}

// ---------------- API ENDPOINTS ----------------

// 1. Auth & Profiles
app.post('/api/auth/login', (req, res) => {
  const emailVal = req.body && req.body.email;
  if (!emailVal || typeof emailVal !== 'string') {
    return res.status(400).json({ success: false, message: 'A valid email address is required.' });
  }

  const email = emailVal.trim();
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address cannot be empty.' });
  }

  const user = USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (user) {
    // Sync existing demo users to Supabase to seed/sync the database instantly on login
    saveUserToSupabase(user);
    res.json({ success: true, user });
  } else {
    // If user is accessing an admin account but it is not predefined, must block it!
    if (email.toLowerCase().includes('admin') || email.toLowerCase().includes('owner')) {
      return res.status(403).json({ success: false, message: 'Only predefined administrators can sign in.' });
    }
    
    // Support custom profile fields from the client
    const customRole = req.body && req.body.role;
    const customName = req.body && req.body.name;
    const customPhone = req.body && req.body.phone;
    const customAddress = req.body && req.body.address;
    
    const role: UserRole = (customRole && ['admin', 'restaurant', 'volunteer', 'orphanage', 'donor'].includes(customRole))
      ? customRole as UserRole
      : email.toLowerCase().includes('orph') ? 'orphanage' 
      : email.toLowerCase().includes('vol') ? 'volunteer'
      : email.toLowerCase().includes('rest') ? 'restaurant'
      : 'donor';
      
    // Set up gender-neutral/professional avatars corresponding to the chosen role
    let avatarUrl = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'; // Neutral placeholder
    if (role === 'restaurant') {
      avatarUrl = 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=150'; // Green Bistro / Kitchen
    } else if (role === 'orphanage') {
      avatarUrl = 'https://images.unsplash.com/photo-1511949860663-92c5c57d48a7?w=150'; // Institution / Care
    } else if (role === 'volunteer') {
      avatarUrl = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'; // Active Courier
    }

    const newUser: User = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      email: email,
      name: customName ? customName.trim() : email.split('@')[0].toUpperCase(),
      role: role,
      isVerified: role !== 'orphanage', // Default orphanages are pending verification for admin demo aspect!
      avatarUrl: avatarUrl,
      phone: customPhone ? customPhone.trim() : '+91 8985284209',
      address: customAddress ? customAddress.trim() : 'G.Pulla Reddy Engineering College, Kurnool',
    };
    
    if (role === 'orphanage') {
      newUser.organizationDetails = { 
        childrenCount: req.body?.childrenCount ? Number(req.body.childrenCount) : 30, 
        capacity: req.body?.capacity ? Number(req.body.capacity) : 50,
        verificationDocument: 'NY-ORG-' + Math.floor(10000 + Math.random() * 90000)
      };
    } else if (role === 'restaurant') {
      newUser.restaurantDetails = {
        cuisineType: req.body?.cuisineType || 'Healthy Provisions',
        operatingHours: req.body?.operatingHours || '09:00 AM - 09:00 PM',
        rating: 5.0
      };
    } else if (role === 'volunteer') {
      newUser.volunteerDetails = {
        vehicleType: req.body?.vehicleType || 'bike',
        rating: 5.0,
        completedDeliveriesCount: 0,
        volunteerHours: 0
      };
    }
    
    USERS.push(newUser);
    // Setup coordinates dynamically
    USER_COORDINATES[newUser.id] = { 
      lat: 40.7 + (Math.random() * 0.15 - 0.07), 
      lng: -73.97 + (Math.random() * 0.1 - 0.05) 
    };

    // Sync to Supabase in the background
    saveUserToSupabase(newUser);

    res.json({ success: true, user: newUser });
  }
});

app.get('/api/users', async (req, res) => {
  await loadFromSupabase();
  res.json(USERS);
});

// Admin approves users, orphanages, and restaurants
app.put('/api/users/:id/verify', (req, res) => {
  const { id } = req.params;
  const user = USERS.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  user.isVerified = true;
  
  // Custom automated notification to user
  const notId = 'not_' + Math.random().toString(36).substr(2, 9);
  const notObj: Notification = {
    id: notId,
    userId: user.id,
    title: 'Account Verified! 🌟',
    message: 'FoodBridge admins have verified your account details. You can now operate at full capacity.',
    type: 'system',
    createdAt: new Date().toISOString(),
    isRead: false,
  };
  NOTIFICATIONS.unshift(notObj);

  // Sync to Supabase
  saveUserToSupabase(user);
  saveNotificationToSupabase(notObj);

  res.json({ success: true, user });
});

// Delete user (Manage users section)
app.delete('/api/users/:id', async (req, res) => {
  const { id } = req.params;
  const index = USERS.findIndex(u => u.id === id);
  if (index !== -1) {
    USERS.splice(index, 1);
  }
  await deleteUserFromSupabase(id);
  res.json({ success: true, message: 'User deleted' });
});

// 2. Donations
app.get('/api/donations', async (req, res) => {
  await loadFromSupabase();
  res.json(DONATIONS);
});

app.post('/api/donations', (req, res) => {
  const donationData = req.body;
  const id = 'don_' + Math.random().toString(36).substr(2, 9);
  
  // Set coordinates dynamically based on user or fallback
  const donorCoords = USER_COORDINATES[donationData.donorId] || { lat: 40.75 + (Math.random() * 0.05), lng: -73.98 - (Math.random() * 0.05) };
  
  const newDonation: Donation = {
    id,
    foodName: donationData.foodName,
    foodCategory: donationData.foodCategory,
    isVeg: donationData.isVeg,
    quantity: donationData.quantity,
    servesPeople: Number(donationData.servesPeople || 5),
    prepTime: donationData.prepTime || new Date().toISOString(),
    expiryTime: donationData.expiryTime || new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    pickupAddress: donationData.pickupAddress,
    phoneNumber: donationData.phoneNumber,
    imageUrl: donationData.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
    notes: donationData.notes || '',
    donorId: donationData.donorId,
    donorName: donationData.donorName,
    donorType: donationData.donorType || 'individual',
    status: 'posted',
    createdAt: new Date().toISOString(),
    coordinates: donorCoords,
    isRecurring: donationData.isRecurring || false,
    recurrenceSchedule: donationData.recurrenceSchedule || '',
    donationType: donationData.donationType || 'food',
  };

  DONATIONS.unshift(newDonation);

  // Sync donation to Supabase
  saveDonationToSupabase(newDonation);

  // Trigger automated Admin notification
  const adminNot: Notification = {
    id: 'not_' + Math.random().toString(36).substr(2, 9),
    userId: 'usr_admin',
    title: 'New Donation Created',
    message: `${newDonation.donorName} created a new listing: "${newDonation.foodName}"`,
    type: 'creation',
    createdAt: new Date().toISOString(),
    isRead: false,
    donationId: id,
  };
  NOTIFICATIONS.unshift(adminNot);
  saveNotificationToSupabase(adminNot);

  // Check for orphanages in range to send a notify hint
  const scoreMatches = computeSmartMatchesForDonation(newDonation);
  if (scoreMatches.length > 0 && scoreMatches[0].score > 60) {
    const topOrphId = scoreMatches[0].orphanageId;
    const isEssentials = newDonation.donationType === 'essentials';
    const matchNot: Notification = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      userId: topOrphId,
      title: isEssentials ? '👔 Essential Goods Match Nearby!' : '🚨 Surplus Food Match Nearby!',
      message: isEssentials
        ? `${newDonation.donorName} posted vital essential goods matching your needs (${newDonation.servesPeople} items total).`
        : `${newDonation.donorName} posted surplus food matching your needs (${newDonation.servesPeople} servings).`,
      type: 'creation',
      createdAt: new Date().toISOString(),
      isRead: false,
      donationId: id,
    };
    NOTIFICATIONS.unshift(matchNot);
    saveNotificationToSupabase(matchNot);
  }

  res.status(201).json({ success: true, donation: newDonation });
});

app.put('/api/donations/:id', (req, res) => {
  const { id } = req.params;
  const donation = DONATIONS.find(d => d.id === id);
  if (!donation) {
    return res.status(404).json({ message: 'Donation not found' });
  }

  const keys = Object.keys(req.body);
  keys.forEach(key => {
    // @ts-ignore
    donation[key] = req.body[key];
  });

  // Sync to Supabase
  saveDonationToSupabase(donation);

  res.json({ success: true, donation });
});

app.delete('/api/donations/:id', (req, res) => {
  const { id } = req.params;
  const index = DONATIONS.findIndex(d => d.id === id);
  if (index !== -1) {
    DONATIONS.splice(index, 1);
    
    // Sync deletion to Supabase
    deleteDonationFromSupabase(id);

    res.json({ success: true, message: 'Donation deleted successfully' });
  } else {
    res.status(404).json({ message: 'Donation not found' });
  }
});

// Update donation status (Transitions & Notifications)
app.put('/api/donations/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, volunteerId, volunteerName, orphanageId, orphanageName } = req.body;
  
  const donation = DONATIONS.find(d => d.id === id);
  if (!donation) {
    return res.status(404).json({ message: 'Donation not found' });
  }

  const oldStatus = donation.status;
  donation.status = status as DonationStatus;

  if (volunteerId) {
    donation.volunteerId = volunteerId;
    donation.volunteerName = volunteerName || 'Assigned Volunteer';
  }
  if (orphanageId) {
    donation.orphanageId = orphanageId;
    donation.orphanageName = orphanageName || 'Assigned Orphanage';
  }

  // Handle Notifications on transitions
  const createToastNotification = (userId: string, title: string, message: string, type: any) => {
    const notObj = {
      id: 'not_' + Math.random().toString(36).substr(2, 9),
      userId,
      title,
      message,
      type,
      createdAt: new Date().toISOString(),
      isRead: false,
      donationId: id,
    };
    NOTIFICATIONS.unshift(notObj);
    saveNotificationToSupabase(notObj);
  };

  // 1. Accepted by Orphanage
  if (status === 'accepted' && oldStatus === 'posted') {
    createToastNotification(donation.donorId, 'Surplus Food Claimed! 🧡', `Great news! "${donation.orphanageName}" has accepted your surplus food donation.`, 'acceptance');
  }

  // 2. Volunteer Assigned
  if (status === 'volunteer_assigned') {
    const vName = donation.volunteerName;
    createToastNotification(donation.donorId, 'Volunteer Dispatched 🚲', `${vName} has been assigned to pick up your donation.`, 'assignment');
    if (donation.orphanageId) {
      createToastNotification(donation.orphanageId, 'Courier Dispatched', `Volunteer ${vName} is on their way to pick up your matched food donation!`, 'assignment');
    }
    if (donation.volunteerId) {
      createToastNotification(donation.volunteerId, 'New Task Assigned 📦', `You have accepted to deliver surplus food from "${donation.donorName}" to "${donation.orphanageName || 'Orphanage'}"`, 'assignment');
    }
  }

  // 3. Picked Up / In Transit
  if (status === 'picked_up' || status === 'in_transit') {
    const transitMsg = `Your donation is on the move! Volunteer ${donation.volunteerName || 'courier'} is heading to "${donation.orphanageName || 'the shelter'}"`;
    createToastNotification(donation.donorId, 'Food In Transit 🚚', transitMsg, 'system');
    if (donation.orphanageId) {
      createToastNotification(donation.orphanageId, 'Food On The Way!', `Our volunteer is in transit. Stored temperature checked & safe.`, 'system');
    }
  }

  // 4. Delivered / Completed
  if (status === 'delivered') {
    createToastNotification(donation.donorId, 'Food Delivered! 🎉', `Beautiful! Your surplus food has reached "${donation.orphanageName || 'the shelter'}" safe and sound.`, 'delivery');
    if (donation.orphanageId) {
      createToastNotification(donation.orphanageId, 'Donation Received 🍽️', `Please verify receipt details and mark as completely completed to finalize.`, 'delivery');
    }
  }

  if (status === 'completed') {
    createToastNotification(donation.donorId, 'Impact Finalized! 💚', `The delivery is 100% complete! Meal saved successfully!`, 'delivery');
    if (donation.volunteerId) {
      createToastNotification(donation.volunteerId, 'Task Accomplished! 🏆', `Awesome job! Delivery finalized. Added to your service hours.`, 'delivery');
      
      // Update volunteer stats
      const vol = USERS.find(u => u.id === donation.volunteerId);
      if (vol && vol.volunteerDetails) {
        vol.volunteerDetails.completedDeliveriesCount = (vol.volunteerDetails.completedDeliveriesCount || 0) + 1;
        vol.volunteerDetails.volunteerHours = (vol.volunteerDetails.volunteerHours || 1) + 1;
        
        // Sync updated volunteer to Supabase
        saveUserToSupabase(vol);
      }
    }
  }

  // Sync updated donation status
  saveDonationToSupabase(donation);

  res.json({ success: true, donation });
});

// Smart Match Recommendation Engine Endpoint
app.get('/api/donations/:id/smart-matches', (req, res) => {
  const { id } = req.params;
  const donation = DONATIONS.find(d => d.id === id);
  if (!donation) {
    return res.status(404).json({ message: 'Donation not found' });
  }

  const recommendations = computeSmartMatchesForDonation(donation);
  res.json({ success: true, recommendations });
});

// Auto-assign Volunteer Endpoint
app.post('/api/donations/:id/auto-assign-volunteer', (req, res) => {
  const { id } = req.params;
  const donation = DONATIONS.find(d => d.id === id);
  if (!donation) {
    return res.status(404).json({ message: 'Donation not found' });
  }

  const bestVolunteer = assignOptimalVolunteerForDonation(donation);
  if (!bestVolunteer) {
    return res.status(400).json({ success: false, message: 'No registered/verified volunteer is available at this time.' });
  }

  donation.status = 'volunteer_assigned';
  donation.volunteerId = bestVolunteer.id;
  donation.volunteerName = bestVolunteer.name;

  // Dispatch Assignment Notifications
  const volNot = {
    id: 'not_' + Math.random().toString(36).substr(2, 9),
    userId: bestVolunteer.id,
    title: '🚚 Dispatch Call: Quick Assignment',
    message: `Nearest volunteer match. Deliver "${donation.foodName}" to "${donation.orphanageName || 'Orphanage Room'}"`,
    type: 'assignment' as const,
    createdAt: new Date().toISOString(),
    isRead: false,
    donationId: id,
  };
  NOTIFICATIONS.unshift(volNot);
  saveNotificationToSupabase(volNot);

  const donorNot = {
    id: 'not_' + Math.random().toString(36).substr(2, 9),
    userId: donation.donorId,
    title: 'Volunteer Auto-Assigned! 🚲',
    message: `Nearest volunteer "${bestVolunteer.name}" has been requested for pickup.`,
    type: 'assignment' as const,
    createdAt: new Date().toISOString(),
    isRead: false,
    donationId: id,
  };
  NOTIFICATIONS.unshift(donorNot);
  saveNotificationToSupabase(donorNot);

  // Sync donation to Supabase
  saveDonationToSupabase(donation);

  res.json({ success: true, donation, volunteer: bestVolunteer });
});

// 3. Notifications endpoints
app.get('/api/notifications', (req, res) => {
  res.json(NOTIFICATIONS);
});

app.put('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  const notification = NOTIFICATIONS.find(n => n.id === id);
  if (notification) {
    notification.isRead = true;
    
    // Sync to Supabase
    saveNotificationToSupabase(notification);

    res.json({ success: true, notification });
  } else {
    res.status(404).json({ message: 'Notification not found' });
  }
});

app.post('/api/notifications/read-all', (req, res) => {
  const { userId } = req.body;
  NOTIFICATIONS.forEach(n => {
    if (n.userId === userId) {
      n.isRead = true;
      saveNotificationToSupabase(n);
    }
  });
  res.json({ success: true });
});

// 4. Global Platform Statistics and Analytics
app.get('/api/analytics', async (req, res) => {
  // Sync live dataset from Supabase tables
  await loadFromSupabase();

  const completedDonations = DONATIONS.filter(d => d.status === 'completed');
  
  const mealsDonated = DONATIONS.filter(d => d.donationType === 'food' || !d.donationType || ['Cooked Meals', 'Bakery', 'Veg/Fruits', 'Dry Groceries', 'Packaged Foods'].includes(d.foodCategory)).reduce((acc, d) => acc + (d.servesPeople || 0), 0);

  const clothesDonated = DONATIONS.filter(d => d.foodCategory === 'Clothing' || d.donationType === 'clothing' || (d.foodName && (d.foodName.toLowerCase().includes('coat') || d.foodName.toLowerCase().includes('sweater') || d.foodName.toLowerCase().includes('cloth') || d.foodName.toLowerCase().includes('shirt') || d.foodName.toLowerCase().includes('pant') || d.foodName.toLowerCase().includes('jacket') || d.foodName.toLowerCase().includes('dress') || d.foodName.toLowerCase().includes('blanket') || d.foodName.toLowerCase().includes('wear')))).reduce((acc, d) => acc + (d.servesPeople || 1), 0);

  const toysDonated = DONATIONS.filter(d => ['Toys & Play Kits', 'Books & School Supplies', 'Toys & Recreation'].includes(d.foodCategory) || d.donationType === 'toys' || (d.foodName && (d.foodName.toLowerCase().includes('toy') || d.foodName.toLowerCase().includes('book') || d.foodName.toLowerCase().includes('game') || d.foodName.toLowerCase().includes('puzzle') || d.foodName.toLowerCase().includes('block') || d.foodName.toLowerCase().includes('kit')))).reduce((acc, d) => acc + (d.servesPeople || 1), 0);

  const activeVolunteers = USERS.filter(u => u.role === 'volunteer' && u.isVerified).length;
  const restaurantsConnected = USERS.filter(u => u.role === 'restaurant' && u.isVerified).length;
  const orphanagesHelped = USERS.filter(u => u.role === 'orphanage' && u.isVerified).length;
  
  const totalDonationKg = completedDonations.reduce((acc, d) => {
    const parsed = parseFloat(d.quantity);
    if (!isNaN(parsed)) {
      return acc + parsed;
    }
    return acc + ((d.servesPeople || 0) * 0.4);
  }, 0);

  // Compute category distributions
  const categoryCounts: Record<string, number> = {};
  DONATIONS.forEach(d => {
    const cat = d.foodCategory || 'Other';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoryDistribution = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    value: categoryCounts[cat]
  }));

  // Create monthly trends based on live data
  const monthlyImpact = [
    { month: 'Jan', donations: 42, meals: 380, wasteSavedKg: 150 },
    { month: 'Feb', donations: 56, meals: 490, wasteSavedKg: 195 },
    { month: 'Mar', donations: 68, meals: 540, wasteSavedKg: 210 },
    { month: 'Apr', donations: 74, meals: 680, wasteSavedKg: 270 },
    { month: 'May', donations: 89, meals: 810, wasteSavedKg: 320 },
    { month: 'Jun', donations: DONATIONS.length, meals: mealsDonated, wasteSavedKg: Math.round(totalDonationKg) }
  ];

  res.json({
    stats: {
      mealsDonated,
      clothesDonated,
      toysDonated,
      activeVolunteers,
      restaurantsConnected,
      orphanagesHelped,
      totalDonationKg: Math.round(totalDonationKg),
    },
    categoryDistribution,
    monthlyImpact
  });
});

// Contact endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  // Trigger admin notification
  NOTIFICATIONS.unshift({
    id: 'not_' + Math.random().toString(36).substr(2, 9),
    userId: 'usr_admin',
    title: '📩 New Contact Form Message',
    message: `From ${name} (${email}): "${message.substring(0, 50)}..."`,
    type: 'system',
    createdAt: new Date().toISOString(),
    isRead: false,
  });
  res.json({ success: true, message: 'Thank you for reaching out! Our team will contact you shortly.' });
});

// Supabase Connection Status Diagnostic Endpoint
app.get('/api/supabase/status', async (req, res) => {
  const config = getSupabaseConfig();
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    return res.json({
      initialized: false,
      success: false,
      url: config.url,
      keyFormat: 'none',
      isDefaultUrl: !config.isUrlProvided,
      isDefaultKey: !config.isKeyProvided,
      error: 'Supabase client could not be initialized. Please check your URL and Key.'
    });
  }

  const isJwt = config.key.startsWith('eyJ');
  const isSbKey = config.key.startsWith('sb_');
  let keyFormatStr = '';
  if (isJwt) {
    keyFormatStr = 'JWT Token (Valid standard format)';
  } else if (isSbKey) {
    keyFormatStr = 'Supabase Key (sb_...)';
  } else if (config.isKeyProvided) {
    keyFormatStr = 'Custom Key Format';
  } else {
    keyFormatStr = 'Fallback Key (sb_publishable_...)';
  }

  let queryError: string | null = null;
  let testSuccess = false;

  try {
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) {
      queryError = error.message;
    } else {
      testSuccess = true;
    }
  } catch (err: any) {
    queryError = err.message || String(err);
  }

  res.json({
    initialized: true,
    success: testSuccess,
    url: config.url,
    keyFormat: keyFormatStr,
    keyPrefix: config.key.substring(0, 15) + '...',
    isDefaultUrl: !config.isUrlProvided,
    isDefaultKey: !config.isKeyProvided,
    error: queryError
  });
});

// Update Supabase Runtime Credentials Endpoint
app.post('/api/supabase/config', async (req, res) => {
  const { url, key } = req.body || {};
  if (url) runtimeOverrideUrl = url;
  if (key) runtimeOverrideKey = key;

  // Reset active client to force re-initialization
  activeSupabaseClient = null;
  const config = getSupabaseConfig();
  const client = getSupabaseClient();

  if (client) {
    // Attempt auto sync
    await loadFromSupabase();
  }

  res.json({
    success: true,
    message: 'Supabase connection parameters updated successfully',
    url: config.url,
    isDefaultUrl: !config.isUrlProvided,
    isDefaultKey: !config.isKeyProvided
  });
});

// ---------------- VITE DEV SERVER MIDDLEWARE & STATIC ASSET CONTROLLER ----------------

async function startServer() {
  // Load database tables from Supabase before configuring routes/Vite
  await loadFromSupabase();

  // Vite dev or production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodBridge Express Server booted on http://0.0.0.0:${PORT}`);
  });
}

startServer();
