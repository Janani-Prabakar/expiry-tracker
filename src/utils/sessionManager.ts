// Session management utilities

export interface SessionInfo {
  isValid: boolean
  user: any | null
  isRemembered: boolean
}

export class SessionManager {
  static checkSession(): SessionInfo {
    try {
      const userData = localStorage.getItem('user')
      const userExpiration = localStorage.getItem('userExpiration')
      const rememberedEmail = localStorage.getItem('rememberedEmail')
      
      if (!userData) {
        return { isValid: false, user: null, isRemembered: !!rememberedEmail }
      }

      // Check if session has expired
      if (userExpiration) {
        const expirationDate = new Date(userExpiration)
        const currentDate = new Date()
        
        if (currentDate > expirationDate) {
          // Session expired, clear user data but keep remembered email
          localStorage.removeItem('user')
          localStorage.removeItem('userExpiration')
          return { isValid: false, user: null, isRemembered: !!rememberedEmail }
        }
      }

      const parsedUser = JSON.parse(userData)
      return { isValid: true, user: parsedUser, isRemembered: !!rememberedEmail }
    } catch (error) {
      console.error('Error checking session:', error)
      // Clear corrupted data
      localStorage.removeItem('user')
      localStorage.removeItem('userExpiration')
      return { isValid: false, user: null, isRemembered: false }
    }
  }

  static setSession(user: any, rememberMe: boolean = false) {
    // Store user data
    localStorage.setItem('user', JSON.stringify(user))
    
    // Set expiration based on remember me preference
    const expirationDate = new Date()
    if (rememberMe) {
      // 30 days for remembered users
      expirationDate.setDate(expirationDate.getDate() + 30)
    } else {
      // 1 day for session-only users
      expirationDate.setDate(expirationDate.getDate() + 1)
    }
    localStorage.setItem('userExpiration', expirationDate.toISOString())
  }

  static setRememberedEmail(email: string) {
    localStorage.setItem('rememberedEmail', email)
  }

  static clearRememberedEmail() {
    localStorage.removeItem('rememberedEmail')
  }

  static getRememberedEmail(): string | null {
    return localStorage.getItem('rememberedEmail')
  }

  static clearSession() {
    localStorage.removeItem('user')
    localStorage.removeItem('userExpiration')
    // Note: We keep rememberedEmail for future logins
  }

  static clearAll() {
    localStorage.removeItem('user')
    localStorage.removeItem('userExpiration')
    localStorage.removeItem('rememberedEmail')
  }

  static extendSession() {
    const userData = localStorage.getItem('user')
    if (userData) {
      // Extend session by resetting expiration
      const rememberedEmail = localStorage.getItem('rememberedEmail')
      const isRemembered = !!rememberedEmail
      
      const expirationDate = new Date()
      if (isRemembered) {
        expirationDate.setDate(expirationDate.getDate() + 30)
      } else {
        expirationDate.setDate(expirationDate.getDate() + 1)
      }
      localStorage.setItem('userExpiration', expirationDate.toISOString())
    }
  }
}
