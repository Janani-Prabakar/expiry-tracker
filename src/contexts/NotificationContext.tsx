'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { Notification } from '@/types'
import toast from 'react-hot-toast'

interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  markAsRead: (notificationId: string) => void
  markAllAsRead: () => void
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void
  removeNotification: (notificationId: string) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    // Load notifications from localStorage or API
    loadNotifications()
    
    // Set up service worker for push notifications
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      registerServiceWorker()
    }
  }, [])

  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length
    setUnreadCount(unread)
  }, [notifications])

  const loadNotifications = async () => {
    try {
      // TODO: Replace with actual API call
      const saved = localStorage.getItem('notifications')
      if (saved) {
        setNotifications(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Error loading notifications:', error)
    }
  }

  const saveNotifications = (newNotifications: Notification[]) => {
    try {
      localStorage.setItem('notifications', JSON.stringify(newNotifications))
      setNotifications(newNotifications)
    } catch (error) {
      console.error('Error saving notifications:', error)
    }
  }

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      console.log('Service Worker registered:', registration)
      
      // Request notification permission
      if (Notification.permission === 'default') {
        await Notification.requestPermission()
      }
    } catch (error) {
      console.error('Service Worker registration failed:', error)
    }
  }

  const markAsRead = (notificationId: string) => {
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    )
    saveNotifications(updated)
  }

  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }))
    saveNotifications(updated)
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    
    const updated = [newNotification, ...notifications]
    saveNotifications(updated)
    
    // Show toast notification
    toast(notification.message, {
      icon: getNotificationIcon(notification.type),
      duration: 5000,
    })
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
      })
    }
  }

  const removeNotification = (notificationId: string) => {
    const updated = notifications.filter(n => n.id !== notificationId)
    saveNotifications(updated)
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'expiry_warning':
        return '⚠️'
      case 'expiry_today':
        return '🚨'
      case 'expired':
        return '❌'
      case 'donation_reminder':
        return '❤️'
      case 'recipe_suggestion':
        return '👨‍🍳'
      default:
        return '🔔'
    }
  }

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
    removeNotification,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
