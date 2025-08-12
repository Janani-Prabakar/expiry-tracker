'use client'

import React, { useState } from 'react'

interface ReceiptScannerProps {
  onItemsDetected: (items: Array<{name: string, date?: string}>) => void
  onClose: () => void
}

const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ onItemsDetected, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false)

  const processDemoReceipt = () => {
    setIsProcessing(true)
    
    // Simulate processing delay
    setTimeout(() => {
      const demoItems = [
        { name: 'MILK 2% 1 GAL', date: '2024-12-31' },
        { name: 'BREAD WHOLE WHEAT', date: '2024-12-31' },
        { name: 'EGGS LARGE DOZEN', date: '2024-12-31' },
        { name: 'BANANA ORGANIC', date: '2024-12-31' },
        { name: 'CHICKEN BREAST', date: '2024-12-31' }
      ]
      
      setIsProcessing(false)
      onItemsDetected(demoItems)
    }, 1000)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Scan Receipt</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <div className="mt-4">
              <h4 className="text-md font-medium text-gray-900 mb-2">
                Receipt Scanner (Simplified Version)
              </h4>
              <p className="text-sm text-gray-500 mb-4">
                OCR functionality temporarily simplified for stability
              </p>
            </div>
            
            {isProcessing ? (
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  Processing demo receipt...
                </div>
                <div className="flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-x-3">
                <button
                  type="button"
                  onClick={processDemoReceipt}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                >
                  Try Demo Receipt
                </button>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReceiptScanner
