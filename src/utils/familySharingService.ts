export interface FamilyMember {
  id: string
  name: string
  email: string
  role: 'admin' | 'member'
  joinedAt: string
  avatar?: string
  isActive: boolean
}

export interface FamilyGroup {
  id: string
  name: string
  description?: string
  createdAt: string
  createdBy: string
  members: FamilyMember[]
  settings: {
    allowMemberInvites: boolean
    shareReminders: boolean
    shareRecipes: boolean
    requireApprovalForNewMembers: boolean
  }
}

export interface SharedProduct {
  id: string
  productId: string
  familyId: string
  sharedBy: string
  sharedByName: string
  name: string
  category: string
  expiryDate: string
  location?: string
  notes?: string
  status: 'safe' | 'warning' | 'expired'
  daysUntilExpiry: number
  sharedAt: string
  isActive: boolean
}

export interface FamilyInvitation {
  id: string
  familyId: string
  familyName: string
  invitedBy: string
  invitedByName: string
  inviteCode: string
  status: 'pending' | 'accepted' | 'declined' | 'expired'
  createdAt: string
  expiresAt: string
  message?: string
}

export class FamilySharingService {
  private static readonly FAMILY_STORAGE_KEY = 'family-groups'
  private static readonly INVITATIONS_STORAGE_KEY = 'family-invitations'

  static createFamily(userId: string, userName: string, familyName: string, description?: string): FamilyGroup {
    const familyId = `family-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    const family: FamilyGroup = {
      id: familyId,
      name: familyName,
      description,
      createdAt: new Date().toISOString(),
      createdBy: userId,
      members: [
        {
          id: userId,
          name: userName,
          email: '',
          role: 'admin',
          joinedAt: new Date().toISOString(),
          isActive: true
        }
      ],
      settings: {
        allowMemberInvites: true,
        shareReminders: true,
        shareRecipes: true,
        requireApprovalForNewMembers: false
      }
    }

    this.saveFamily(family)
    return family
  }

  static getUserFamily(userId: string): FamilyGroup | null {
    const families = this.getFamilies()
    return families.find(family => 
      family.members.some(member => member.id === userId && member.isActive)
    ) || null
  }

  static getFamilies(): FamilyGroup[] {
    if (typeof window === 'undefined') return []
    
    const stored = localStorage.getItem(this.FAMILY_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  }

  static saveFamily(family: FamilyGroup): void {
    if (typeof window === 'undefined') return
    
    const families = this.getFamilies()
    const index = families.findIndex(f => f.id === family.id)
    
    if (index >= 0) {
      families[index] = family
    } else {
      families.push(family)
    }
    
    localStorage.setItem(this.FAMILY_STORAGE_KEY, JSON.stringify(families))
  }

  static inviteMember(familyId: string, invitedBy: string, invitedByName: string, inviteCode: string): FamilyInvitation | null {
    const family = this.getFamilies().find(f => f.id === familyId)
    if (!family) return null

    const invitation: FamilyInvitation = {
      id: `invite-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      familyId,
      familyName: family.name,
      invitedBy,
      invitedByName,
      inviteCode,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      message: `You've been invited to join the ${family.name} family group!`
    }

    this.saveInvitation(invitation)
    return invitation
  }

  static joinFamily(userId: string, userName: string, inviteCode: string): boolean {
    try {
      // Find the invitation by invite code
      const invitation = this.getAllInvitations().find(i => 
        i.inviteCode === inviteCode && 
        i.status === 'pending' && 
        new Date(i.expiresAt) > new Date()
      )

      if (!invitation) return false

      // Find the family
      const family = this.getFamilies().find(f => f.id === invitation.familyId)
      if (!family) return false

      // Check if user is already a member
      if (family.members.some(m => m.id === userId && m.isActive)) return false

      // Add user to family
      const newMember: FamilyMember = {
        id: userId,
        name: userName,
        email: '',
        role: 'member',
        joinedAt: new Date().toISOString(),
        isActive: true
      }

      family.members.push(newMember)
      this.saveFamily(family)

      // Update invitation status
      invitation.status = 'accepted'
      this.saveInvitation(invitation)

      return true
    } catch (error) {
      console.error('Error joining family:', error)
      return false
    }
  }

  static leaveFamily(userId: string): boolean {
    const families = this.getFamilies()
    const family = families.find(f => 
      f.members.some(m => m.id === userId && m.isActive)
    )

    if (!family) return false

    const member = family.members.find(m => m.id === userId)
    if (!member) return false

    const admins = family.members.filter(m => m.role === 'admin' && m.isActive)
    if (member.role === 'admin' && admins.length === 1) {
      const otherMembers = family.members.filter(m => m.id !== userId && m.isActive)
      if (otherMembers.length > 0) {
        otherMembers[0].role = 'admin'
      } else {
        this.deleteFamily(family.id)
        return true
      }
    }

    member.isActive = false
    this.saveFamily(family)
    return true
  }

  static getSharedProducts(familyId: string): SharedProduct[] {
    if (typeof window === 'undefined') return []
    
    const stored = localStorage.getItem(`family-${familyId}-products`)
    return stored ? JSON.parse(stored) : []
  }

  static shareProduct(familyId: string, userId: string, userName: string, product: {
    id: string
    name: string
    category: string
    expiryDate: string
    location?: string
    notes?: string
  }): boolean {
    try {
      const families = this.getFamilies()
      const family = families.find(f => f.id === familyId)
      
      if (!family) return false
      
      // Check if user is a member
      const isMember = family.members.some(m => m.id === userId && m.isActive)
      if (!isMember) return false
      
      const sharedProduct: SharedProduct = {
        id: `shared-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        productId: product.id,
        familyId,
        sharedBy: userId,
        sharedByName: userName,
        name: product.name,
        category: product.category,
        expiryDate: product.expiryDate,
        location: product.location || 'Home',
        notes: product.notes || '',
        status: this.calculateProductStatus(product.expiryDate),
        daysUntilExpiry: this.calculateDaysUntilExpiry(product.expiryDate),
        sharedAt: new Date().toISOString(),
        isActive: true
      }
      
      // Save shared product
      const sharedProducts = this.getSharedProducts(familyId)
      sharedProducts.push(sharedProduct)
      localStorage.setItem(`family-${familyId}-products`, JSON.stringify(sharedProducts))
      
      return true
    } catch (error) {
      console.error('Error sharing product:', error)
      return false
    }
  }

  static unshareProduct(familyId: string, productId: string, userId: string): boolean {
    try {
      const sharedProducts = this.getSharedProducts(familyId)
      const productIndex = sharedProducts.findIndex(p => 
        p.productId === productId && p.sharedBy === userId
      )
      
      if (productIndex === -1) return false
      
      sharedProducts.splice(productIndex, 1)
      localStorage.setItem(`family-${familyId}-products`, JSON.stringify(sharedProducts))
      
      return true
    } catch (error) {
      console.error('Error unsharing product:', error)
      return false
    }
  }

  static generateInviteCode(): string {
    return Math.random().toString(36).substr(2, 8).toUpperCase()
  }

  private static getAllInvitations(): FamilyInvitation[] {
    if (typeof window === 'undefined') return []
    
    const stored = localStorage.getItem(this.INVITATIONS_STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  }

  private static saveInvitation(invitation: FamilyInvitation): void {
    if (typeof window === 'undefined') return
    
    const invitations = this.getAllInvitations()
    const index = invitations.findIndex(i => i.id === invitation.id)
    
    if (index >= 0) {
      invitations[index] = invitation
    } else {
      invitations.push(invitation)
    }
    
    localStorage.setItem(this.INVITATIONS_STORAGE_KEY, JSON.stringify(invitations))
  }

  private static deleteFamily(familyId: string): void {
    if (typeof window === 'undefined') return
    
    const families = this.getFamilies()
    const filtered = families.filter(f => f.id !== familyId)
    localStorage.setItem(this.FAMILY_STORAGE_KEY, JSON.stringify(filtered))
  }

  private static calculateProductStatus(expiryDate: string): 'safe' | 'warning' | 'expired' {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'expired'
    if (diffDays <= 7) return 'warning'
    return 'safe'
  }

  private static calculateDaysUntilExpiry(expiryDate: string): number {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - today.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }
}

export default FamilySharingService
