'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import BarcodeScanner from '../../src/components/BarcodeScannerHybrid'
import ReceiptScanner from '../../src/components/ReceiptScannerSimple'
import ReminderDashboard from '../../src/components/ReminderDashboard'
import ReminderSettingsModal from '../../src/components/ReminderSettingsModal'
import RecipeSuggestions from '../../src/components/RecipeSuggestions'
import FamilyManagement from '../../src/components/FamilyManagement'
import { ReminderService } from '../../src/utils/reminderService'
import { SessionManager } from '../../src/utils/sessionManager'
import { FamilySharingService } from '../../src/utils/familySharingService'

interface User {
  id: string
  name: string
  email: string
}

interface Item {
  id: string
  name: string
  category: string
  expiryDate: string
  status: 'safe' | 'warning' | 'expired'
  daysUntilExpiry: number
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false)
  const [showReceiptScanner, setShowReceiptScanner] = useState(false)
  const [showScanningDemo, setShowScanningDemo] = useState<'barcode' | 'receipt' | null>(null)
    const [showScanningOptions, setShowScanningOptions] = useState<'barcode' | 'receipt' | null>(null)
  const [showReminderSettings, setShowReminderSettings] = useState(false)
  const [familyUpdateTrigger, setFamilyUpdateTrigger] = useState(0)
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | 'safe' | 'warning' | 'expired'>('all')
  const [showStatsModal, setShowStatsModal] = useState<'safe' | 'warning' | 'expired' | 'all' | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in and session is valid
    const sessionInfo = SessionManager.checkSession()
    
    if (!sessionInfo.isValid) {
      if (sessionInfo.user === null) {
        // Session expired or no user data
        router.push('/login?message=Session expired. Please log in again.')
      } else {
        router.push('/login')
      }
      return
    }

    try {
      setUser(sessionInfo.user)
      
      // Calculate proper dates from current date (August 12, 2025)
      const currentDate = new Date('2025-08-12')
      
      // Load demo items with proper future dates
      const demoItems: Item[] = [
        {
          id: '1',
          name: 'Milk',
          category: 'Food',
          expiryDate: '2025-08-27', // 15 days from now
          status: 'safe',
          daysUntilExpiry: 15
        },
        {
          id: '2',
          name: 'Bread',
          category: 'Food',
          expiryDate: '2025-08-15', // 3 days from now
          status: 'warning',
          daysUntilExpiry: 3
        },
        {
          id: '3',
          name: 'Yogurt',
          category: 'Food',
          expiryDate: '2025-08-10', // 2 days ago
          status: 'expired',
          daysUntilExpiry: -2
        },
        {
          id: '4',
          name: 'Car Insurance',
          category: 'Insurance',
          expiryDate: '2026-01-25', // ~165 days from now
          status: 'safe',
          daysUntilExpiry: 165
        },
        {
          id: '5',
          name: 'Vitamins',
          category: 'Medicine',
          expiryDate: '2025-08-17', // 5 days from now
          status: 'warning',
          daysUntilExpiry: 5
        }
      ]
      setItems(demoItems)
      
      // Check and show reminders after a brief delay
      setTimeout(() => {
        ReminderService.checkAndShowReminders(demoItems)
      }, 1000)
    } catch (error) {
      console.error('Error parsing user data:', error)
      router.push('/login')
    } finally {
      setLoading(false)
    }

    // Add event listeners for demo scanning
    const handleDemoBarcode = (event: any) => {
      const code = event.detail.code
      handleBarcodeDetected(code)
    }

    const handleDemoReceipt = (event: any) => {
      const items = event.detail.items
      handleReceiptItemsDetected(items)
    }

    window.addEventListener('demoBarcode', handleDemoBarcode)
    window.addEventListener('demoReceipt', handleDemoReceipt)

    return () => {
      window.removeEventListener('demoBarcode', handleDemoBarcode)
      window.removeEventListener('demoReceipt', handleDemoReceipt)
    }
  }, [router])

  // Debug effect to track statusFilter changes
  useEffect(() => {
    console.log('StatusFilter state changed to:', statusFilter)
    console.log('Filtered items count:', getFilteredItems().length)
  }, [statusFilter, items])

  const handleLogout = () => {
    SessionManager.clearSession()
    router.push('/')
  }

  const handleAddItem = () => {
    setShowAddModal(true)
  }

  const handleScanBarcode = () => {
    // Show options: Real scan or Demo
    setShowScanningOptions('barcode')
  }

  const handleScanReceipt = () => {
    // Show options: Real scan or Demo
    setShowScanningOptions('receipt')
  }

  const handleBarcodeDetected = async (code: string) => {
    setShowBarcodeScanner(false)
    
    // In a real app, you would look up product info from a database
    // For demo, we'll create a mock item
    const newItem: Item = {
      id: Date.now().toString(),
      name: `Product (${code})`,
      category: 'Food', // Default category
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      status: 'safe',
      daysUntilExpiry: 30
    }
    
    setItems(prev => [...prev, newItem])
    setSuccessMessage(`Item "${newItem.name}" added from barcode scan!`)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleReceiptItemsDetected = (detectedItems: Array<{name: string, date?: string}>) => {
    setShowReceiptScanner(false)
    
    const newItems: Item[] = detectedItems.map((item, index) => {
      // Calculate expiry date (default to 7 days if not detected)
      let expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      let daysUntilExpiry = 7
      
      if (item.date) {
        const parsedDate = new Date(item.date)
        if (!isNaN(parsedDate.getTime())) {
          expiryDate = parsedDate.toISOString().split('T')[0]
          daysUntilExpiry = Math.ceil((parsedDate.getTime() - new Date('2025-08-12').getTime()) / (1000 * 60 * 60 * 24))
        }
      }
      
      let status: 'safe' | 'warning' | 'expired' = 'safe'
      if (daysUntilExpiry < 0) status = 'expired'
      else if (daysUntilExpiry <= 7) status = 'warning'
      
      return {
        id: (Date.now() + index).toString(),
        name: item.name,
        category: 'Food', // Default category for receipt items
        expiryDate,
        status,
        daysUntilExpiry
      }
    })
    
    setItems(prev => [...prev, ...newItems])
    setSuccessMessage(`${newItems.length} items added from receipt scan!`)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleEditItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId)
    if (item) {
      setEditingItem(item)
      setShowEditModal(true)
    }
  }

  const handleUpdateItem = (updatedItem: Item) => {
    setItems(prev => prev.map(item => 
      item.id === updatedItem.id ? updatedItem : item
    ))
    setShowEditModal(false)
    setEditingItem(null)
    setSuccessMessage(`"${updatedItem.name}" has been updated successfully!`)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleDeleteItem = (itemId: string) => {
    const item = items.find(i => i.id === itemId)
    if (confirm(`Are you sure you want to delete "${item?.name}"?`)) {
      setItems(prev => prev.filter(i => i.id !== itemId))
      setSuccessMessage(`"${item?.name}" has been deleted successfully!`)
      setTimeout(() => setSuccessMessage(''), 3000)
    }
  }

  // Helper function to check if user is part of any family
  const isUserInFamily = () => {
    if (!user) return false
    return FamilySharingService.getUserFamily(user.id) !== null
  }

  // Filter items based on status filter
  const getFilteredItems = () => {
    if (statusFilter === 'all') return items
    return items.filter(item => item.status === statusFilter)
  }

  // Handle stats card clicks
  const handleStatsCardClick = (filter: 'all' | 'safe' | 'warning' | 'expired') => {
    console.log('Stats card clicked:', filter)
    // Open modal overlay instead of flipping
    setShowStatsModal(filter)
  }

  const handleShareWithFamily = (itemId: string) => {
    if (!user) return

    const item = items.find(i => i.id === itemId)
    if (!item) return

    const userFamily = FamilySharingService.getUserFamily(user.id)
    if (!userFamily) {
      alert('You need to be part of a family to share items.\n\nCreate a family or join an existing one in the Family Sharing section below.')
      return
    }

    // Show confirmation dialog before sharing
    const confirmShare = confirm(
      `Share "${item.name}" with your family?\n\n` +
      `This will make this item visible to all ${userFamily.name} family members.\n\n` +
      `Product Details:\n` +
      `• Name: ${item.name}\n` +
      `• Category: ${item.category}\n` +
      `• Expires: ${new Date(item.expiryDate).toLocaleDateString()}\n\n` +
      `Are you sure you want to share this item?`
    )

    if (!confirmShare) return

    const success = FamilySharingService.shareProduct(
      userFamily.id,
      user.id,
      user.name,
      {
        id: item.id,
        name: item.name,
        category: item.category,
        expiryDate: item.expiryDate,
        location: 'Home', // Default location
        notes: `Shared from ${user.name}'s personal items`
      }
    )

    if (success) {
      setSuccessMessage(`"${item.name}" has been shared with your family!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      // Trigger family component refresh
      setFamilyUpdateTrigger(prev => prev + 1)
    } else {
      alert('Failed to share item with family. Please try again.')
    }
  }

  // Multiselect handlers
  const handleSelectItem = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const handleSelectAll = () => {
    if (selectedItems.length === items.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(items.map(item => item.id))
    }
  }

  const handleBulkDelete = () => {
    if (selectedItems.length === 0) return

    const selectedItemNames = items
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.name)

    const confirmDelete = confirm(
      `Delete ${selectedItems.length} selected items?\n\n` +
      `Items to be deleted:\n${selectedItemNames.map(name => `• ${name}`).join('\n')}\n\n` +
      `This action cannot be undone. Are you sure?`
    )

    if (confirmDelete) {
      setItems(prev => prev.filter(item => !selectedItems.includes(item.id)))
      setSuccessMessage(`${selectedItems.length} items deleted successfully!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      setSelectedItems([])
      setShowBulkActions(false)
    }
  }

  const handleBulkShare = () => {
    if (!user || selectedItems.length === 0) return

    // Check if user is part of a family
    if (!isUserInFamily()) {
      alert('You need to be part of a family to share items.\n\nCreate a family or join an existing one in the Family Sharing section below.')
      return
    }

    const userFamily = FamilySharingService.getUserFamily(user.id)
    if (!userFamily) {
      alert('You need to be part of a family to share items.\n\nCreate a family or join an existing one in the Family Sharing section below.')
      return
    }

    const selectedItemNames = items
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.name)

    const confirmShare = confirm(
      `Share ${selectedItems.length} selected items with ${userFamily.name}?\n\n` +
      `Items to be shared:\n${selectedItemNames.map(name => `• ${name}`).join('\n')}\n\n` +
      `All family members will be able to see these items. Continue?`
    )

    if (!confirmShare) return

    let successCount = 0
    const selectedItemsData = items.filter(item => selectedItems.includes(item.id))

    selectedItemsData.forEach(item => {
      const success = FamilySharingService.shareProduct(
        userFamily.id,
        user.id,
        user.name,
        {
          id: item.id,
          name: item.name,
          category: item.category,
          expiryDate: item.expiryDate,
          location: 'Home',
          notes: `Shared from ${user.name}'s personal items`
        }
      )
      if (success) successCount++
    })

    if (successCount > 0) {
      setSuccessMessage(`${successCount} items shared with your family!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      setFamilyUpdateTrigger(prev => prev + 1)
    }

    if (successCount < selectedItems.length) {
      alert(`${selectedItems.length - successCount} items failed to share. Please try again.`)
    }

    setSelectedItems([])
    setShowBulkActions(false)
  }

  const handleBulkEdit = () => {
    if (selectedItems.length === 0) return
    
    alert(`Bulk edit for ${selectedItems.length} items.\n\nThis feature allows you to edit multiple items at once.\n\n(Note: Detailed bulk edit modal would be implemented here)`)
    // TODO: Implement bulk edit modal
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe': return 'text-green-600 bg-green-100'
      case 'warning': return 'text-yellow-600 bg-yellow-100'
      case 'expired': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusText = (status: string, daysUntilExpiry: number) => {
    if (status === 'expired') return `Expired ${Math.abs(daysUntilExpiry)} days ago`
    if (status === 'warning') return `Expires in ${daysUntilExpiry} days`
    return `${daysUntilExpiry} days remaining`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-gradient-to-r from-green-600 to-green-500 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">EA</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Expiry Alert Hub</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 rounded-md bg-green-50 p-4 border border-green-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Safe Items Card */}
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleStatsCardClick('safe')
            }}
            className="bg-white p-6 rounded-lg shadow cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 text-left w-full"
          >
            <div className="flex items-center pointer-events-none">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{items.filter(item => item.status === 'safe').length}</p>
                <p className="text-gray-600">Safe Items</p>
              </div>
            </div>
          </button>

          {/* Warning Items Card */}
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleStatsCardClick('warning')
            }}
            className="bg-white p-6 rounded-lg shadow cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 text-left w-full"
          >
            <div className="flex items-center pointer-events-none">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{items.filter(item => item.status === 'warning').length}</p>
                <p className="text-gray-600">Expiring Soon</p>
              </div>
            </div>
          </button>

          {/* Expired Items Card */}
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleStatsCardClick('expired')
            }}
            className="bg-white p-6 rounded-lg shadow cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 text-left w-full"
          >
            <div className="flex items-center pointer-events-none">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{items.filter(item => item.status === 'expired').length}</p>
                <p className="text-gray-600">Expired Items</p>
              </div>
            </div>
          </button>

          {/* Total Items Card */}
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              handleStatsCardClick('all')
            }}
            className="bg-white p-6 rounded-lg shadow cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 text-left w-full"
          >
            <div className="flex items-center pointer-events-none">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{items.length}</p>
                <p className="text-gray-600">Total Items</p>
              </div>
            </div>
          </button>
        </div>

        {/* Smart Reminders */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Smart Reminders</h2>
            <button
              onClick={() => setShowReminderSettings(true)}
              className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Settings
            </button>
          </div>
          <div className="p-6">
            <ReminderDashboard 
              products={items} 
              onProductSelect={(productId) => {
                const product = items.find(item => item.id === productId)
                if (product) {
                  setEditingItem(product)
                }
              }}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={handleAddItem}
                className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
              >
                <svg className="w-8 h-8 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <div className="text-left">
                  <p className="font-medium text-gray-900">Add Item Manually</p>
                  <p className="text-sm text-gray-500">Enter item details manually</p>
                </div>
              </button>

              <button 
                onClick={handleScanBarcode}
                className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
              >
                <svg className="w-8 h-8 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="text-left">
                  <p className="font-medium text-gray-900">Scan Barcode</p>
                  <p className="text-sm text-gray-500">Use camera or demo mode</p>
                </div>
              </button>

              <button 
                onClick={handleScanReceipt}
                className="flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
              >
                <svg className="w-8 h-8 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <div className="text-left">
                  <p className="font-medium text-gray-900">Scan Receipt</p>
                  <p className="text-sm text-gray-500">Upload image or demo mode</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Recipe Suggestions */}
        <RecipeSuggestions products={items} />

        {/* Family Management */}
        {user && (
          <FamilyManagement 
            userId={user.id} 
            userName={user.name}
            updateTrigger={familyUpdateTrigger}
            onFamilyUpdate={() => {
              // Refresh the dashboard data when family changes
              setSuccessMessage('Family settings updated!')
              setTimeout(() => setSuccessMessage(''), 3000)
            }}
          />
        )}

        {/* Items List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h2 className="text-lg font-semibold text-gray-900">Your Items</h2>
              </div>
              {selectedItems.length > 0 && (
                <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
                  <span className="text-sm text-blue-800 font-medium">
                    {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
                  </span>
                  <div className="flex space-x-2">
                    <div className="relative group">
                      <button
                        onClick={handleBulkShare}
                        disabled={!isUserInFamily()}
                        className={`px-3 py-1 text-sm rounded ${
                          isUserInFamily() 
                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        title={isUserInFamily() ? "Share selected items" : ""}
                      >
                        Share
                      </button>
                      {!isUserInFamily() && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                          Products can be shared only if you are part of a family group
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleBulkEdit}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      title="Edit selected items"
                    >
                      Edit
                    </button>
                    <button
                      onClick={handleBulkDelete}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                      title="Delete selected items"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setSelectedItems([])}
                      className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
                      title="Clear selection"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="w-12 px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={items.length > 0 && selectedItems.length === items.length}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="w-32 px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="text-gray-500">
                        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="text-lg font-medium text-gray-900 mb-1">
                          No items found
                        </p>
                        <p className="text-sm text-gray-500">
                          Add some items to get started!
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="w-12 px-6 py-4 whitespace-nowrap text-center">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{item.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{new Date(item.expiryDate).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                        {getStatusText(item.status, item.daysUntilExpiry)}
                      </span>
                    </td>
                    <td className="w-32 px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-3">
                        <div className="relative group">
                          <button 
                            onClick={() => handleShareWithFamily(item.id)}
                            disabled={!isUserInFamily()}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors ${
                              isUserInFamily() 
                                ? 'text-blue-600 hover:text-blue-900 hover:bg-blue-50' 
                                : 'text-gray-400 cursor-not-allowed'
                            }`}
                            title={isUserInFamily() ? "Share with Family" : ""}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                            </svg>
                          </button>
                          {!isUserInFamily() && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                              Products can be shared only if you are part of a family group
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => handleEditItem(item.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-green-600 hover:text-green-900 hover:bg-green-50 transition-colors"
                          title="Edit Item"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDeleteItem(item.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-red-600 hover:text-red-900 hover:bg-red-50 transition-colors"
                          title="Delete Item"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Add New Item</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.target as HTMLFormElement)
                const newItem: Item = {
                  id: Date.now().toString(),
                  name: formData.get('name') as string,
                  category: formData.get('category') as string,
                  expiryDate: formData.get('expiryDate') as string,
                  status: 'safe', // Will be calculated based on date
                  daysUntilExpiry: Math.ceil((new Date(formData.get('expiryDate') as string).getTime() - new Date('2025-08-12').getTime()) / (1000 * 60 * 60 * 24))
                }
                
                // Update status based on days until expiry
                if (newItem.daysUntilExpiry < 0) newItem.status = 'expired'
                else if (newItem.daysUntilExpiry <= 7) newItem.status = 'warning'
                else newItem.status = 'safe'
                
                setItems(prev => [...prev, newItem])
                setShowAddModal(false)
                setSuccessMessage(`"${newItem.name}" has been added successfully!`)
                setTimeout(() => setSuccessMessage(''), 3000)
              }}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter item name"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Select category</option>
                    <option value="Food">Food</option>
                    <option value="Medicine">Medicine</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Warranty">Warranty</option>
                    <option value="Subscription">Subscription</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    name="expiryDate"
                    required
                    min="2025-08-12"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Add Item
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditModal && editingItem && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Edit Item</h3>
                <button
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingItem(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.target as HTMLFormElement)
                const updatedItem: Item = {
                  id: editingItem.id,
                  name: formData.get('name') as string,
                  category: formData.get('category') as string,
                  expiryDate: formData.get('expiryDate') as string,
                  status: editingItem.status,
                  daysUntilExpiry: Math.ceil((new Date(formData.get('expiryDate') as string).getTime() - new Date('2025-08-12').getTime()) / (1000 * 60 * 60 * 24))
                }
                
                // Update status based on days until expiry
                if (updatedItem.daysUntilExpiry < 0) updatedItem.status = 'expired'
                else if (updatedItem.daysUntilExpiry <= 7) updatedItem.status = 'warning'
                else updatedItem.status = 'safe'
                
                handleUpdateItem(updatedItem)
              }}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={editingItem.name}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter item name"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    required
                    defaultValue={editingItem.category}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Select category</option>
                    <option value="Food">Food</option>
                    <option value="Medicine">Medicine</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Warranty">Warranty</option>
                    <option value="Subscription">Subscription</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    name="expiryDate"
                    required
                    defaultValue={editingItem.expiryDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false)
                      setEditingItem(null)
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Update Item
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Scanner */}
      {showBarcodeScanner && (
        <BarcodeScanner
          onDetected={handleBarcodeDetected}
          onClose={() => setShowBarcodeScanner(false)}
        />
      )}

      {/* Receipt Scanner */}
      {showReceiptScanner && (
        <ReceiptScanner
          onItemsDetected={handleReceiptItemsDetected}
          onClose={() => setShowReceiptScanner(false)}
        />
      )}

      {/* Scanning Options Modal */}
      {showScanningOptions && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {showScanningOptions === 'barcode' ? 'Barcode Scanner Options' : 'Receipt Scanner Options'}
                </h3>
                <button
                  onClick={() => setShowScanningOptions(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  Choose how you want to {showScanningOptions === 'barcode' ? 'scan barcodes' : 'process receipts'}:
                </p>
                
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setShowScanningOptions(null)
                      if (showScanningOptions === 'barcode') {
                        setShowBarcodeScanner(true)
                      } else {
                        setShowReceiptScanner(true)
                      }
                    }}
                    className="w-full flex items-center p-4 border-2 border-green-200 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors"
                  >
                    <div className="flex-shrink-0 mr-3">
                      {showScanningOptions === 'barcode' ? (
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      ) : (
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      )}
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">
                        {showScanningOptions === 'barcode' ? 'Real Camera Scanning' : 'Real Image Processing'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {showScanningOptions === 'barcode' 
                          ? 'Use your device camera to scan actual barcodes'
                          : 'Upload and process actual receipt images'
                        }
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setShowScanningOptions(null)
                      setShowScanningDemo(showScanningOptions)
                    }}
                    className="w-full flex items-center p-4 border-2 border-blue-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex-shrink-0 mr-3">
                      <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">Demo Mode</p>
                      <p className="text-sm text-gray-500">
                        {showScanningOptions === 'barcode' 
                          ? 'Simulate barcode scanning with sample data'
                          : 'Simulate receipt processing with sample items'
                        }
                      </p>
                    </div>
                  </button>
                </div>
                
                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => setShowScanningOptions(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scanning Demo Modal */}
      {showScanningDemo && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {showScanningDemo === 'barcode' ? 'Barcode Scanner Demo' : 'Receipt Scanner Demo'}
                </h3>
                <button
                  onClick={() => setShowScanningDemo(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Demo Mode</h4>
                  <p className="text-sm text-blue-800">
                    {showScanningDemo === 'barcode' 
                      ? "This will simulate scanning a barcode and add a sample product to your list."
                      : "This will simulate processing a receipt and add sample items to your list."
                    }
                  </p>
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowScanningDemo(null)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setShowScanningDemo(null)
                      
                      setTimeout(() => {
                        if (showScanningDemo === 'barcode') {
                          handleBarcodeDetected('1234567890123')
                        } else {
                          handleReceiptItemsDetected([
                            { name: 'Organic Milk', date: '2025-08-20' },
                            { name: 'Whole Wheat Bread' },
                            { name: 'Greek Yogurt', date: '2025-08-18' }
                          ])
                        }
                      }, 500)
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Run Demo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reminder Settings Modal */}
      <ReminderSettingsModal
        isOpen={showReminderSettings}
        onClose={() => setShowReminderSettings(false)}
        onSettingsUpdate={() => {
          // Force re-render of reminder dashboard by updating a dummy state
          setSuccessMessage('Reminder settings updated!')
          setTimeout(() => setSuccessMessage(''), 3000)
        }}
      />

      {/* Stats Modal Overlay */}
      {showStatsModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  {showStatsModal === 'safe' && (
                    <>
                      <div className="p-3 bg-green-100 rounded-lg">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">Safe Items</h3>
                        <p className="text-gray-600">{items.filter(item => item.status === 'safe').length} items with plenty of time remaining</p>
                      </div>
                    </>
                  )}
                  {showStatsModal === 'warning' && (
                    <>
                      <div className="p-3 bg-yellow-100 rounded-lg">
                        <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">Expiring Soon</h3>
                        <p className="text-gray-600">{items.filter(item => item.status === 'warning').length} items expiring within 7 days</p>
                      </div>
                    </>
                  )}
                  {showStatsModal === 'expired' && (
                    <>
                      <div className="p-3 bg-red-100 rounded-lg">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">Expired Items</h3>
                        <p className="text-gray-600">{items.filter(item => item.status === 'expired').length} items that have already expired</p>
                      </div>
                    </>
                  )}
                  {showStatsModal === 'all' && (
                    <>
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">All Items</h3>
                        <p className="text-gray-600">{items.length} total items in your inventory</p>
                      </div>
                    </>
                  )}
                </div>
                <button
                  onClick={() => setShowStatsModal(null)}
                  className="text-gray-400 hover:text-gray-600 p-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="max-h-96 overflow-y-auto">
                {showStatsModal === 'safe' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.filter(item => item.status === 'safe').map(item => (
                      <div key={item.id} className="bg-green-50 border border-green-200 p-4 rounded-lg">
                        <div className="font-medium text-gray-900 mb-1">{item.name}</div>
                        <div className="text-sm text-gray-600 mb-2">{item.category}</div>
                        <div className="text-sm text-green-700 font-medium">{item.daysUntilExpiry} days remaining</div>
                        <div className="text-xs text-gray-500">Expires: {new Date(item.expiryDate).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}

                {showStatsModal === 'warning' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.filter(item => item.status === 'warning').map(item => (
                      <div key={item.id} className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                        <div className="font-medium text-gray-900 mb-1">{item.name}</div>
                        <div className="text-sm text-gray-600 mb-2">{item.category}</div>
                        <div className="text-sm text-yellow-700 font-medium">Expires in {item.daysUntilExpiry} days</div>
                        <div className="text-xs text-gray-500">Expires: {new Date(item.expiryDate).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}

                {showStatsModal === 'expired' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.filter(item => item.status === 'expired').map(item => (
                      <div key={item.id} className="bg-red-50 border border-red-200 p-4 rounded-lg">
                        <div className="font-medium text-gray-900 mb-1">{item.name}</div>
                        <div className="text-sm text-gray-600 mb-2">{item.category}</div>
                        <div className="text-sm text-red-700 font-medium">Expired {Math.abs(item.daysUntilExpiry)} days ago</div>
                        <div className="text-xs text-gray-500">Expired: {new Date(item.expiryDate).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                )}

                {showStatsModal === 'all' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map(item => (
                      <div key={item.id} className={`p-4 rounded-lg border ${
                        item.status === 'safe' ? 'bg-green-50 border-green-200' :
                        item.status === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                        'bg-red-50 border-red-200'
                      }`}>
                        <div className="font-medium text-gray-900 mb-1">{item.name}</div>
                        <div className="text-sm text-gray-600 mb-2">{item.category}</div>
                        <div className={`text-sm font-medium ${
                          item.status === 'safe' ? 'text-green-700' :
                          item.status === 'warning' ? 'text-yellow-700' :
                          'text-red-700'
                        }`}>
                          {item.status === 'expired' 
                            ? `Expired ${Math.abs(item.daysUntilExpiry)} days ago`
                            : item.status === 'warning' 
                            ? `Expires in ${item.daysUntilExpiry} days`
                            : `${item.daysUntilExpiry} days remaining`
                          }
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.status === 'expired' ? 'Expired' : 'Expires'}: {new Date(item.expiryDate).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Empty State */}
                {((showStatsModal === 'safe' && items.filter(item => item.status === 'safe').length === 0) ||
                  (showStatsModal === 'warning' && items.filter(item => item.status === 'warning').length === 0) ||
                  (showStatsModal === 'expired' && items.filter(item => item.status === 'expired').length === 0) ||
                  (showStatsModal === 'all' && items.length === 0)) && (
                  <div className="text-center py-12">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <p className="text-lg font-medium text-gray-900 mb-1">
                        No {showStatsModal === 'all' ? '' : showStatsModal === 'warning' ? 'expiring' : showStatsModal} items found
                      </p>
                      <p className="text-sm text-gray-500">
                        {showStatsModal === 'all' 
                          ? 'Add some items to get started!' 
                          : `You don't have any ${showStatsModal === 'warning' ? 'expiring' : showStatsModal} items right now.`
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowStatsModal(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
