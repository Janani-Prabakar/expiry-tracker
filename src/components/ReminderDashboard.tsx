'use client'

import { useState, useEffect } from 'react'
import { ReminderService, ProductReminder } from '../utils/reminderService'

interface ReminderDashboardProps {
  products: any[]
  onProductSelect?: (productId: string) => void
}

export default function ReminderDashboard({ products, onProductSelect }: ReminderDashboardProps) {
  const [reminders, setReminders] = useState<{
    expired: ProductReminder[]
    expiringSoon: ProductReminder[]
    total: number
  }>({ expired: [], expiringSoon: [], total: 0 })

  const [settings, setSettings] = useState(ReminderService.getReminderSettings())

  useEffect(() => {
    const updateReminders = () => {
      const reminderData = ReminderService.getDashboardReminders(products)
      setReminders(reminderData)
      
      // Show notifications for new reminders if enabled
      if (settings.enabled && settings.methods.includes('browser')) {
        reminderData.expired.forEach(reminder => {
          ReminderService.showNotification(reminder)
        })
        reminderData.expiringSoon.forEach(reminder => {
          ReminderService.showNotification(reminder)
        })
      }
    }

    updateReminders()
    
    // Set up interval to check reminders periodically
    const interval = setInterval(updateReminders, 60000) // Check every minute
    
    return () => clearInterval(interval)
  }, [products, settings])

  const refreshSettings = () => {
    setSettings(ReminderService.getReminderSettings())
  }

  if (!settings.enabled) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5v-12" />
          </svg>
          <p className="text-sm text-gray-600">Smart reminders are disabled. Enable them in settings to get expiry alerts.</p>
        </div>
      </div>
    )
  }

  if (reminders.total === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <p className="text-sm text-green-700 font-medium">All good! No expiry alerts at this time.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-yellow-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className="text-sm text-yellow-700 font-medium">
            {reminders.total} reminder{reminders.total > 1 ? 's' : ''} - 
            {reminders.expired.length > 0 && ` ${reminders.expired.length} expired`}
            {reminders.expired.length > 0 && reminders.expiringSoon.length > 0 && ', '}
            {reminders.expiringSoon.length > 0 && ` ${reminders.expiringSoon.length} expiring soon`}
          </p>
        </div>
      </div>

      {/* Expired Products */}
      {reminders.expired.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-red-800 mb-3 flex items-center">
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Expired Products ({reminders.expired.length})
          </h4>
          <div className="space-y-2">
            {reminders.expired.map((reminder) => (
              <div 
                key={reminder.productId}
                className="flex items-center justify-between bg-white p-3 rounded border border-red-200 cursor-pointer hover:bg-red-25"
                onClick={() => onProductSelect?.(reminder.productId)}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{reminder.productName}</p>
                  <p className="text-xs text-red-600">
                    {ReminderService.getStatusText(reminder.daysUntilExpiry)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Expired
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expiring Soon */}
      {reminders.expiringSoon.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-orange-800 mb-3 flex items-center">
            <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Expiring Soon ({reminders.expiringSoon.length})
          </h4>
          <div className="space-y-2">
            {reminders.expiringSoon.map((reminder) => (
              <div 
                key={reminder.productId}
                className="flex items-center justify-between bg-white p-3 rounded border border-orange-200 cursor-pointer hover:bg-orange-25"
                onClick={() => onProductSelect?.(reminder.productId)}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{reminder.productName}</p>
                  <p className="text-xs text-orange-600">
                    {ReminderService.getStatusText(reminder.daysUntilExpiry)}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ReminderService.getStatusColor(reminder.daysUntilExpiry)}`}>
                    {reminder.daysUntilExpiry} day{reminder.daysUntilExpiry > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Link */}
      <div className="text-center">
        <button
          onClick={refreshSettings}
          className="text-xs text-gray-500 hover:text-gray-700 underline"
        >
          Refresh reminder settings
        </button>
      </div>
    </div>
  )
}
