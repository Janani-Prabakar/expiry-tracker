'use client'

import { useState } from 'react'

// Test ReceiptScanner specifically
import ReceiptScanner from '../../src/components/ReceiptScanner'

export default function TestDashboard() {
  const [showScanner, setShowScanner] = useState(false)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Testing ReceiptScanner Component</h1>
      
      <div className="space-y-4">
        <button 
          onClick={() => setShowScanner(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Test ReceiptScanner
        </button>
        
        {showScanner && (
          <ReceiptScanner
            onItemsDetected={(items) => {
              console.log('Detected items:', items)
              setShowScanner(false)
            }}
            onClose={() => setShowScanner(false)}
          />
        )}
      </div>
    </div>
  )
}
