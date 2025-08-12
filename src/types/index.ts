export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'user' | 'admin' | 'business'
  familyId?: string
  organizationId?: string
  preferences: UserPreferences
  createdAt: Date
  updatedAt: Date
}

export interface UserPreferences {
  notifications: {
    email: boolean
    push: boolean
    whatsapp: boolean
    defaultReminder: number // days before expiry
    escalationReminder: number // days before expiry for escalation
  }
  theme: 'light' | 'dark' | 'system'
  language: string
  timezone: string
}

export interface Item {
  id: string
  name: string
  description?: string
  category: ItemCategory
  expiryDate: Date
  purchaseDate?: Date
  price?: number
  quantity?: number
  barcode?: string
  images: string[]
  notes?: string
  location?: string
  brand?: string
  userId: string
  familyId?: string
  organizationId?: string
  reminderSent: boolean
  reminderDates: Date[]
  status: 'safe' | 'warning' | 'expired'
  createdAt: Date
  updatedAt: Date
}

export interface ItemCategory {
  id: string
  name: string
  icon: string
  color: string
  defaultReminderDays: number
}

export interface Family {
  id: string
  name: string
  adminId: string
  members: FamilyMember[]
  inviteCode: string
  createdAt: Date
  updatedAt: Date
}

export interface FamilyMember {
  id: string
  userId: string
  role: 'admin' | 'member'
  permissions: string[]
  joinedAt: Date
}

export interface Organization {
  id: string
  name: string
  type: 'business' | 'pharmacy' | 'restaurant' | 'retail'
  adminId: string
  members: OrganizationMember[]
  subscription: {
    plan: 'free' | 'basic' | 'premium' | 'enterprise'
    expiresAt: Date
  }
  createdAt: Date
  updatedAt: Date
}

export interface OrganizationMember {
  id: string
  userId: string
  role: 'admin' | 'manager' | 'employee'
  permissions: string[]
  joinedAt: Date
}

export interface Notification {
  id: string
  userId: string
  itemId: string
  type: 'expiry_warning' | 'expiry_today' | 'expired' | 'donation_reminder' | 'recipe_suggestion'
  title: string
  message: string
  read: boolean
  sent: boolean
  scheduledFor: Date
  sentAt?: Date
  createdAt: Date
}

export interface Recipe {
  id: string
  name: string
  description: string
  ingredients: string[]
  instructions: string[]
  prepTime: number
  cookTime: number
  servings: number
  image?: string
  source?: string
}

export interface DonationCenter {
  id: string
  name: string
  address: string
  phone?: string
  email?: string
  website?: string
  acceptedItems: string[]
  coordinates: {
    lat: number
    lng: number
  }
  openingHours: {
    [key: string]: string
  }
}

export interface Analytics {
  userId: string
  familyId?: string
  organizationId?: string
  period: 'daily' | 'weekly' | 'monthly' | 'yearly'
  data: {
    itemsAdded: number
    itemsExpired: number
    itemsSaved: number
    wasteReduction: number
    moneySaved: number
    categoriesBreakdown: { [category: string]: number }
    expiryTrends: { date: string; count: number }[]
  }
  generatedAt: Date
}
