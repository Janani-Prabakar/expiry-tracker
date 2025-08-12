'use client'

import { useState, useEffect } from 'react'
import { FamilySharingService, FamilyGroup, FamilyMember, SharedProduct } from '../utils/familySharingService'

interface FamilyManagementProps {
  userId: string
  userName: string
  onFamilyUpdate?: () => void
  updateTrigger?: number
}

export default function FamilyManagement({ userId, userName, onFamilyUpdate, updateTrigger }: FamilyManagementProps) {
  const [family, setFamily] = useState<FamilyGroup | null>(null)
  const [sharedProducts, setSharedProducts] = useState<SharedProduct[]>([])
  const [showCreateFamily, setShowCreateFamily] = useState(false)
  const [showInviteMember, setShowInviteMember] = useState(false)
  const [showJoinFamily, setShowJoinFamily] = useState(false)
  const [newFamilyName, setNewFamilyName] = useState('')
  const [newFamilyDescription, setNewFamilyDescription] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFamilyData()
  }, [userId])

  useEffect(() => {
    if (updateTrigger && updateTrigger > 0) {
      loadFamilyData()
    }
  }, [updateTrigger])

  const loadFamilyData = () => {
    setLoading(true)
    try {
      const userFamily = FamilySharingService.getUserFamily(userId)
      setFamily(userFamily)
      
      if (userFamily) {
        const products = FamilySharingService.getSharedProducts(userFamily.id)
        setSharedProducts(products)
      } else {
        setSharedProducts([])
      }
    } catch (error) {
      console.error('Error loading family data:', error)
      setFamily(null)
      setSharedProducts([])
    }
    
    setLoading(false)
  }

  const handleCreateFamily = () => {
    if (!newFamilyName.trim()) return

    try {
      const createdFamily = FamilySharingService.createFamily(
        userId,
        userName,
        newFamilyName.trim(),
        newFamilyDescription.trim()
      )
      
      setFamily(createdFamily)
      setShowCreateFamily(false)
      setNewFamilyName('')
      setNewFamilyDescription('')
      onFamilyUpdate?.()
    } catch (error) {
      console.error('Error creating family:', error)
      alert('Error creating family. Please try again.')
    }
  }

  const handleInviteMember = () => {
    if (!family || !inviteCode.trim()) return

    try {
      const invitation = FamilySharingService.inviteMember(
        family.id,
        userId,
        userName,
        inviteCode.trim()
      )

      if (invitation) {
        // Copy to clipboard and show success message
        navigator.clipboard.writeText(inviteCode.trim()).then(() => {
          alert(`Invitation created successfully!\n\nInvite Code: ${inviteCode.trim()}\n\nThe code has been copied to your clipboard. Share this code with the person you want to invite to your family group.\n\nThe invitation will expire in 7 days.`)
        }).catch(() => {
          alert(`Invitation created successfully!\n\nInvite Code: ${inviteCode.trim()}\n\nShare this code with the person you want to invite to your family group.\n\nThe invitation will expire in 7 days.`)
        })
        
        setShowInviteMember(false)
        setInviteCode('')
        
        // Refresh family data to show any updates
        loadFamilyData()
      } else {
        alert('Failed to create invitation. Please try again.')
      }
    } catch (error) {
      console.error('Error creating invitation:', error)
      alert('Error creating invitation. Please try again.')
    }
  }

  const handleJoinFamily = () => {
    if (!joinCode.trim()) return

    try {
      const success = FamilySharingService.joinFamily(userId, userName, joinCode.trim())
      
      if (success) {
        alert(`Successfully joined the family group!\n\nWelcome to your new family! You can now see shared products and collaborate with other family members.`)
        setShowJoinFamily(false)
        setJoinCode('')
        
        // Refresh family data to show the new family
        loadFamilyData()
        onFamilyUpdate?.()
      } else {
        alert('Failed to join family.\n\nPlease check that:\n• The invite code is correct\n• The invitation has not expired\n• You are not already a member of this family')
      }
    } catch (error) {
      console.error('Error joining family:', error)
      alert('Error joining family. Please try again.')
    }
  }

  const handleLeaveFamily = () => {
    if (!family) return

    if (confirm('Are you sure you want to leave this family? This action cannot be undone.')) {
      const success = FamilySharingService.leaveFamily(userId)
      if (success) {
        setFamily(null)
        setSharedProducts([])
        onFamilyUpdate?.()
      }
    }
  }

  const handleUnshareProduct = (productId: string) => {
    if (!family) return

    if (confirm('Are you sure you want to unshare this product from your family?')) {
      const success = FamilySharingService.unshareProduct(family.id, productId, userId)
      
      if (success) {
        // Refresh shared products
        loadFamilyData()
      } else {
        alert('Failed to unshare product. Please try again.')
      }
    }
  }

  const getRoleColor = (role: string) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe': return 'bg-green-100 text-green-800'
      case 'warning': return 'bg-yellow-100 text-yellow-800'
      case 'expired': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading family information...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <span className="mr-2">👨‍👩‍👧‍👦</span>
            Family Sharing
          </h2>
          {!family && (
            <div className="flex space-x-2">
              <button
                onClick={() => setShowCreateFamily(true)}
                className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-md hover:bg-green-200"
              >
                Create Family
              </button>
              <button
                onClick={() => setShowJoinFamily(true)}
                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-md hover:bg-blue-200"
              >
                Join Family
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {!family ? (
          <div className="text-center py-8">
            <span className="text-4xl">👨‍👩‍👧‍👦</span>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No Family Group</h3>
            <p className="mt-1 text-gray-600 mb-6">
              Create a family group to share expiry tracking with your household members.
            </p>
            <div className="space-x-3">
              <button
                onClick={() => setShowCreateFamily(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
              >
                Create Family Group
              </button>
              <button
                onClick={() => setShowJoinFamily(true)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Join Existing Family
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Family Info */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-green-900">{family.name}</h3>
                  {family.description && (
                    <p className="text-sm text-green-700 mt-1">{family.description}</p>
                  )}
                  <p className="text-xs text-green-600 mt-2">
                    Created {new Date(family.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowInviteMember(true)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                  >
                    Invite Member
                  </button>
                  <button
                    onClick={handleLeaveFamily}
                    className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-md hover:bg-red-200"
                  >
                    Leave Family
                  </button>
                </div>
              </div>
            </div>

            {/* Family Members */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                Family Members ({family.members.length})
              </h4>
              <div className="space-y-2">
                {family.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-gray-700">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {member.name}
                          {member.id === userId && ' (You)'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Joined {new Date(member.joinedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(member.role)}`}>
                        {member.role}
                      </span>
                      <span className={`w-2 h-2 rounded-full ${member.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shared Products */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                Shared Products ({sharedProducts.length})
              </h4>
              {sharedProducts.length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
                  <span className="text-2xl">📦</span>
                  <p className="mt-2 text-sm text-gray-600">
                    No shared products yet. Family members can share products to keep everyone informed.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {sharedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500">
                            Shared by {product.sharedByName}
                            {product.location && ` • ${product.location}`}
                          </p>
                          {product.notes && (
                            <p className="text-xs text-gray-600 mt-1">📝 {product.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(product.status)}`}>
                              {product.daysUntilExpiry} day{product.daysUntilExpiry !== 1 ? 's' : ''}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(product.expiryDate).toLocaleDateString()}
                            </p>
                          </div>
                          {product.sharedBy === userId && (
                            <button
                              onClick={() => handleUnshareProduct(product.productId)}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="Unshare from family"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Create Family Modal */}
      {showCreateFamily && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Create Family Group</h3>
                <button
                  onClick={() => setShowCreateFamily(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Family Name *
                  </label>
                  <input
                    type="text"
                    value={newFamilyName}
                    onChange={(e) => setNewFamilyName(e.target.value)}
                    placeholder="e.g., The Smith Family"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={newFamilyDescription}
                    onChange={(e) => setNewFamilyDescription(e.target.value)}
                    placeholder="A brief description of your family group"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowCreateFamily(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateFamily}
                  disabled={!newFamilyName.trim()}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  Create Family
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInviteMember && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Invite Family Member</h3>
                <button
                  onClick={() => setShowInviteMember(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                  <h4 className="font-medium text-blue-900 mb-1">How Family Invitations Work</h4>
                  <p className="text-sm text-blue-800">
                    1. Generate a unique invite code<br/>
                    2. Share the code with the person you want to invite<br/>
                    3. They can use this code to join your family group<br/>
                    4. Invitations expire after 7 days
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Invite Code *
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Click 'Generate' to create a code"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                    <button
                      onClick={() => setInviteCode(FamilySharingService.generateInviteCode())}
                      className="px-3 py-2 bg-green-100 text-green-700 rounded-md hover:bg-green-200 font-medium"
                    >
                      Generate
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Generate a unique code to share with family members. The code will be copied to your clipboard when you send the invitation.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowInviteMember(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInviteMember}
                  disabled={!inviteCode.trim()}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  Send Invitation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Join Family Modal */}
      {showJoinFamily && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Join Family Group</h3>
                <button
                  onClick={() => setShowJoinFamily(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
                  <h4 className="font-medium text-green-900 mb-1">Joining a Family Group</h4>
                  <p className="text-sm text-green-800">
                    Enter the invite code that a family member shared with you. Once you join, you'll be able to see shared products and collaborate with other family members.
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Family Invite Code *
                  </label>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Enter the invite code (e.g., ABC123XY)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ask a family member for their invite code to join their group. Make sure the code hasn't expired.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowJoinFamily(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleJoinFamily}
                  disabled={!joinCode.trim()}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  Join Family
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
