import fs from 'fs'
import path from 'path'

// Shared user storage for demo purposes
// In production, this would be replaced with a proper database

export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: Date
}

// File-based storage that persists across server restarts
const USERS_FILE = path.join(process.cwd(), 'data', 'users.json')

// Ensure data directory exists
const ensureDataDir = () => {
  const dataDir = path.join(process.cwd(), 'data')
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

// Load users from file
const loadUsers = (): User[] => {
  try {
    ensureDataDir()
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Error loading users:', error)
  }
  return []
}

// Save users to file
const saveUsers = (users: User[]): void => {
  try {
    ensureDataDir()
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2))
  } catch (error) {
    console.error('Error saving users:', error)
  }
}

export const userStorage = {
  // Add a new user
  addUser: (user: User): void => {
    const users = loadUsers()
    users.push(user)
    saveUsers(users)
  },

  // Find user by email
  findByEmail: (email: string): User | undefined => {
    const users = loadUsers()
    return users.find(u => u.email.toLowerCase() === email.toLowerCase())
  },

  // Get all users (for debugging)
  getAllUsers: (): User[] => {
    return loadUsers()
  },

  // Check if email exists
  emailExists: (email: string): boolean => {
    const users = loadUsers()
    return users.some(u => u.email.toLowerCase() === email.toLowerCase())
  }
}
