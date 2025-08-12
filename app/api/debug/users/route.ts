import { NextRequest, NextResponse } from 'next/server'
import { userStorage } from '@/lib/users'

export async function GET(request: NextRequest) {
  try {
    const users = userStorage.getAllUsers()
    
    // Return users without passwords for security
    const safeUsers = users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }))

    return NextResponse.json({
      count: users.length,
      users: safeUsers
    })

  } catch (error) {
    console.error('Debug error:', error)
    return NextResponse.json(
      { error: 'An error occurred' },
      { status: 500 }
    )
  }
}
