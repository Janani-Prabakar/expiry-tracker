'use client'

import { useState } from 'react'

interface BarcodeScannerSimpleProps {
  onDetected: (code: string) => void
  onClose: () => void
}

export default function BarcodeScannerSimple({ onDetected, onClose }: BarcodeScannerSimpleProps) {
  const [manualCode, setManualCode] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualCode.trim()) {
      onDetected(manualCode.trim())
    }
  }

  const handleDemo = () => {
    const demoCodes = [
      '1234567890123',
      '0987654321098', 
      '5551234567890',
      '1111222233334'
    ]
    const randomCode = demoCodes[Math.floor(Math.random() * demoCodes.length)]
    onDetected(randomCode)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Barcode Scanner</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Demo Option */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h4 className="font-medium text-blue-900 mb-2">Demo Mode</h4>
            <p className="text-sm text-blue-800 mb-3">
              Generate a sample barcode for testing
            </p>
            <button
              onClick={handleDemo}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Use Demo Barcode
            </button>
          </div>

          {/* Manual Entry */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
            <h4 className="font-medium text-gray-900 mb-2">Manual Entry</h4>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Barcode Number
                </label>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter barcode number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Add Product
              </button>
            </form>
          </div>

          {/* Camera Note */}
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              📱 Camera scanning temporarily disabled for debugging. Use demo mode or manual entry above.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
