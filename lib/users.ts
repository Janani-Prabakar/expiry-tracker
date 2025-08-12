// Shared user storage for demo purposes
// In production, this would be replaced with a proper database

export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: Date
}

// In-memory storage that persists across API calls
const users: User[] = []

export const userStorage = {
  // Add a new user
  addUser: (user: User): void => {
    users.push(user)
  },

  // Find user by email
  findByEmail: (email: string): User | undefined => {
    return users.find(u => u.email.toLowerCase() === email.toLowerCase())
  },

  // Get all users (for debugging)
  getAllUsers: (): User[] => {
    return users
  },

  // Check if email exists
  emailExists: (email: string): boolean => {
    return users.some(u => u.email.toLowerCase() === email.toLowerCase())
  }
}
