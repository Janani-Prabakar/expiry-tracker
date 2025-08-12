import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Expiry Alert Hub - Never let food, medicine, or money go to waste',
  description: 'Comprehensive expiry tracking system for food, medicine, warranties, insurance, and subscriptions',
  keywords: ['expiry tracker', 'food tracker', 'medicine tracker', 'warranty tracker', 'reminder app'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        {children}
      </body>
    </html>
  )
}
