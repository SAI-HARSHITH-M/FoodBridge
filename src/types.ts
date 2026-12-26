/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'donor' | 'restaurant' | 'volunteer' | 'orphanage' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
  role: UserRole;
  isVerified: boolean;
  phone?: string;
  address?: string;
  // Role specific fields
  organizationDetails?: {
    childrenCount?: number;
    capacity?: number;
    verificationDocument?: string;
  };
  restaurantDetails?: {
    cuisineType?: string;
    operatingHours?: string;
    rating?: number;
  };
  volunteerDetails?: {
    vehicleType?: 'bike' | 'car' | 'foot' | 'scooter';
    rating?: number;
    completedDeliveriesCount?: number;
    volunteerHours?: number;
  };
}

export type DonationStatus =
  | 'posted'
  | 'accepted'
  | 'volunteer_assigned'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'expired';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Donation {
  id: string;
  foodName: string;
  foodCategory: string; // e.g. 'Cooked Meals', 'Veg/Fruits', 'Bakery', 'Dry Groceries', 'Packaged Foods'
  isVeg: boolean;
  quantity: string; // e.g. "5 kg", "20 packets"
  servesPeople: number;
  prepTime: string; // ISO String or descriptions like "1h ago"
  expiryTime: string; // ISO String
  pickupAddress: string;
  phoneNumber: string;
  imageUrl: string;
  notes?: string;
  donorId: string;
  donorName: string;
  donorType: 'individual' | 'restaurant';
  status: DonationStatus;
  
  // Matching and fulfillment
  orphanageId?: string;
  orphanageName?: string;
  volunteerId?: string;
  volunteerName?: string;
  
  createdAt: string;
  coordinates: LatLng;
  isRecurring?: boolean;
  recurrenceSchedule?: string; // e.g. "Daily at 8 PM", "Weekly on Saturdays"
  donationType?: 'food' | 'essentials' | 'clothing' | 'toys';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'creation' | 'acceptance' | 'assignment' | 'delivery' | 'system';
  createdAt: string;
  isRead: boolean;
  donationId?: string;
}

export interface AppStats {
  mealsDonated: number;
  clothesDonated?: number;
  toysDonated?: number;
  activeVolunteers: number;
  restaurantsConnected: number;
  orphanagesHelped: number;
  totalDonationKg: number;
}
