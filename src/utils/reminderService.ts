export interface ReminderSettings {
  enabled: boolean
  daysBeforeExpiry: number[]
  notificationTime: string // HH:MM format
  methods: ('browser' | 'email')[]
}

export interface ProductReminder {
  productId: string
  productName: string
  expiryDate: string
  reminderDate: string
  reminderType: 'expiring' | 'expired'
  daysUntilExpiry: number
}

export class ReminderService {
  private static readonly STORAGE_KEY = 'expiry_reminder_settings'
  private static readonly NOTIFICATIONS_KEY = 'expiry_notifications_enabled'

  static getDefaultSettings(): ReminderSettings {
    return {
      enabled: true,
      daysBeforeExpiry: [7, 3, 1], // Remind 7 days, 3 days, and 1 day before expiry
      notificationTime: '09:00',
      methods: ['browser']
    }
  }

  static getReminderSettings(): ReminderSettings {
    if (typeof window === 'undefined') return this.getDefaultSettings()
    
    const stored = localStorage.getItem(this.STORAGE_KEY)
    if (stored) {
      try {
        return { ...this.getDefaultSettings(), ...JSON.parse(stored) }
      } catch {
        return this.getDefaultSettings()
      }
    }
    return this.getDefaultSettings()
  }

  static saveReminderSettings(settings: ReminderSettings): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings))
  }

  static async requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false
    }

    if (Notification.permission === 'granted') {
      return true
    }

    if (Notification.permission === 'denied') {
      return false
    }

    const permission = await Notification.requestPermission()
    const granted = permission === 'granted'
    
    localStorage.setItem(this.NOTIFICATIONS_KEY, granted.toString())
    return granted
  }

  static isNotificationEnabled(): boolean {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false
    }
    return Notification.permission === 'granted'
  }

  static calculateReminders(products: any[]): ProductReminder[] {
    const settings = this.getReminderSettings()
    if (!settings.enabled) return []

    const reminders: ProductReminder[] = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    products.forEach(product => {
      if (!product.expiryDate) return

      const expiryDate = new Date(product.expiryDate)
      expiryDate.setHours(0, 0, 0, 0)
      
      const timeDiff = expiryDate.getTime() - today.getTime()
      const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24))

      // Check if product has expired
      if (daysUntilExpiry < 0) {
        reminders.push({
          productId: product.id,
          productName: product.name,
          expiryDate: product.expiryDate,
          reminderDate: today.toISOString().split('T')[0],
          reminderType: 'expired',
          daysUntilExpiry
        })
      } else {
        // Check if we should remind for this product
        settings.daysBeforeExpiry.forEach(daysBefore => {
          if (daysUntilExpiry === daysBefore) {
            reminders.push({
              productId: product.id,
              productName: product.name,
              expiryDate: product.expiryDate,
              reminderDate: today.toISOString().split('T')[0],
              reminderType: 'expiring',
              daysUntilExpiry
            })
          }
        })
      }
    })

    return reminders
  }

  static async showNotification(reminder: ProductReminder): Promise<void> {
    if (!this.isNotificationEnabled()) return

    const title = reminder.reminderType === 'expired' 
      ? '🔴 Product Expired!' 
      : '⚠️ Product Expiring Soon!'
    
    const body = reminder.reminderType === 'expired'
      ? `${reminder.productName} expired ${Math.abs(reminder.daysUntilExpiry)} day(s) ago`
      : `${reminder.productName} expires in ${reminder.daysUntilExpiry} day(s)`

    try {
      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        tag: `expiry-${reminder.productId}`,
        requireInteraction: true
      })

      notification.onclick = () => {
        window.focus()
        notification.close()
      }

      // Auto-close after 10 seconds
      setTimeout(() => {
        notification.close()
      }, 10000)

    } catch (error) {
      console.error('Failed to show notification:', error)
    }
  }

  static getDashboardReminders(products: any[]): {
    expired: ProductReminder[]
    expiringSoon: ProductReminder[]
    total: number
  } {
    const reminders = this.calculateReminders(products)
    
    const expired = reminders.filter(r => r.reminderType === 'expired')
    const expiringSoon = reminders.filter(r => r.reminderType === 'expiring')
    
    return {
      expired,
      expiringSoon,
      total: reminders.length
    }
  }

  static checkAndShowReminders(products: any[]): void {
    const settings = this.getReminderSettings()
    if (!settings.enabled || !settings.methods.includes('browser')) return

    const reminders = this.calculateReminders(products)
    
    // Show notifications for today's reminders
    reminders.forEach(reminder => {
      const today = new Date().toISOString().split('T')[0]
      if (reminder.reminderDate === today) {
        // Delay slightly to ensure UI is ready
        setTimeout(() => {
          this.showNotification(reminder)
        }, 2000)
      }
    })
  }

  static getStatusColor(daysUntilExpiry: number): string {
    if (daysUntilExpiry < 0) return 'bg-red-100 text-red-800'
    if (daysUntilExpiry <= 3) return 'bg-yellow-100 text-yellow-800'
    if (daysUntilExpiry <= 7) return 'bg-orange-100 text-orange-800'
    return 'bg-green-100 text-green-800'
  }

  static getStatusText(daysUntilExpiry: number): string {
    if (daysUntilExpiry < 0) return `Expired ${Math.abs(daysUntilExpiry)} day(s) ago`
    if (daysUntilExpiry === 0) return 'Expires today'
    if (daysUntilExpiry === 1) return 'Expires tomorrow'
    return `Expires in ${daysUntilExpiry} day(s)`
  }
}
