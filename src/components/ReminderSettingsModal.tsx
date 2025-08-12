'use client'

import { useState, useEffect } from 'react'
import { ReminderService, ReminderSettings } from '../utils/reminderService'

interface ReminderSettingsModalProps {
  isOpen: boolean
  onClose: () => void
  onSettingsUpdate: () => void
}

export default function ReminderSettingsModal({ isOpen, onClose, onSettingsUpdate }: ReminderSettingsModalProps) {
  const [settings, setSettings] = useState<ReminderSettings>(ReminderService.getDefaultSettings())
  const [notificationPermission, setNotificationPermission] = useState<string>('default')

  useEffect(() => {
    if (isOpen) {
      setSettings(ReminderService.getReminderSettings())
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setNotificationPermission(Notification.permission)
      }
    }
  }, [isOpen])

  const handleSave = async () => {
    ReminderService.saveReminderSettings(settings)
    onSettingsUpdate()
    onClose()
  }

  const requestNotificationPermission = async () => {
    const granted = await ReminderService.requestNotificationPermission()
    setNotificationPermission(granted ? 'granted' : 'denied')
    if (granted) {
      setSettings(prev => ({
        ...prev,
        methods: [...prev.methods.filter(m => m !== 'browser'), 'browser'] as ('browser' | 'email')[]
      }))
    }
  }

  const updateDaysBeforeExpiry = (days: number, checked: boolean) => {
    if (checked) {
      setSettings(prev => ({
        ...prev,
        daysBeforeExpiry: [...prev.daysBeforeExpiry, days].sort((a, b) => b - a)
      }))
    } else {
      setSettings(prev => ({
        ...prev,
        daysBeforeExpiry: prev.daysBeforeExpiry.filter(d => d !== days)
      }))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Reminder Settings</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Enable Reminders */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Enable Smart Reminders
              </label>
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setSettings(prev => ({ ...prev, enabled: e.target.checked }))}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
            </div>

            {settings.enabled && (
              <>
                {/* Reminder Days */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Remind me before expiry:
                  </label>
                  <div className="space-y-2">
                    {[14, 7, 3, 1].map(days => (
                      <label key={days} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.daysBeforeExpiry.includes(days)}
                          onChange={(e) => updateDaysBeforeExpiry(days, e.target.checked)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-600">
                          {days === 1 ? '1 day before' : `${days} days before`}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notification Time */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Reminder Time:
                  </label>
                  <input
                    type="time"
                    value={settings.notificationTime}
                    onChange={(e) => setSettings(prev => ({ ...prev, notificationTime: e.target.value }))}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                {/* Notification Methods */}
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    Notification Methods:
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.methods.includes('browser')}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSettings(prev => ({
                                ...prev,
                                methods: [...prev.methods.filter(m => m !== 'browser'), 'browser'] as ('browser' | 'email')[]
                              }))
                            } else {
                              setSettings(prev => ({
                                ...prev,
                                methods: prev.methods.filter(m => m !== 'browser')
                              }))
                            }
                          }}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-600">Browser Notifications</span>
                      </label>
                      {notificationPermission !== 'granted' && (
                        <button
                          onClick={requestNotificationPermission}
                          className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded"
                        >
                          Enable
                        </button>
                      )}
                    </div>
                    {notificationPermission === 'denied' && (
                      <p className="text-xs text-red-600">
                        Browser notifications are blocked. Please enable them in your browser settings.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
