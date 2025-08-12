'use client'

import { useRef, useEffect, useState } from 'react'

interface BarcodeScannerProps {
  onDetected: (code: string) => void
  onClose: () => void
}

export default function BarcodeScanner({ onDetected, onClose }: BarcodeScannerProps) {
  const scannerRef = useRef<HTMLDivElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState('')
  const [Quagga, setQuagga] = useState<any>(null)

  useEffect(() => {
    // Dynamically import Quagga only on client side
    const loadQuagga = async () => {
      try {
        const QuaggaLib = await import('quagga')
        setQuagga(QuaggaLib.default || QuaggaLib)
      } catch (err) {
        console.error('Failed to load Quagga:', err)
        setError('Failed to load barcode scanner library.')
      }
    }

    if (typeof window !== 'undefined') {
      loadQuagga()
    }
  }, [])

  useEffect(() => {
    if (scannerRef.current && !isScanning && Quagga) {
      setIsScanning(true)
      
      Quagga.init({
        inputStream: {
          name: "Live",
          type: "LiveStream",
          target: scannerRef.current,
          constraints: {
            width: 640,
            height: 480,
            facingMode: "environment" // Use back camera
          }
        },
        decoder: {
          readers: [
            "code_128_reader",
            "ean_reader",
            "ean_8_reader", 
            "code_39_reader",
            "code_39_vin_reader",
            "codabar_reader",
            "upc_reader",
            "upc_e_reader",
            "i2of5_reader"
          ]
        },
        locate: true,
        locator: {
          halfSample: true,
          patchSize: "medium",
          debug: {
            showCanvas: true,
            showPatches: false,
            showFoundPatches: false,
            showSkeleton: false,
            showLabels: false,
            showPatchLabels: false,
            showRemainingPatchLabels: false,
            boxFromPatches: {
              showTransformed: true,
              showTransformedBox: true,
              showBB: true
            }
          }
        }
      }, (err) => {
        if (err) {
          console.error('Quagga initialization error:', err)
          setError('Unable to access camera. Please ensure camera permissions are granted.')
          return
        }
        
        Quagga.start()
        
        Quagga.onDetected((result) => {
          if (result.codeResult) {
            onDetected(result.codeResult.code)
            Quagga.stop()
          }
        })
      })
    }

    return () => {
      if (isScanning && Quagga) {
        Quagga.stop()
        setIsScanning(false)
      }
    }
  }, [onDetected, isScanning, Quagga])

  const handleClose = () => {
    if (Quagga) {
      Quagga.stop()
    }
    onClose()
  }

  if (!Quagga) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Loading Barcode Scanner</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading barcode scanner library...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Scan Barcode</h3>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
            <p className="text-red-800 mb-3">{error}</p>
            <div className="space-y-2">
              <p className="text-sm text-red-700">Troubleshooting tips:</p>
              <ul className="text-sm text-red-600 list-disc list-inside space-y-1">
                <li>Allow camera permissions when prompted</li>
                <li>Make sure no other app is using the camera</li>
                <li>Try refreshing the page and try again</li>
                <li>Use demo mode if camera access continues to fail</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center mb-4">
            <p className="text-gray-600 mb-2">Position the barcode within the camera view</p>
            <p className="text-sm text-gray-500 mb-4">Supports UPC, EAN, Code 128, Code 39, and more formats</p>
            <div 
              ref={scannerRef}
              className="border-2 border-dashed border-gray-300 rounded-lg min-h-[300px] flex items-center justify-center bg-black"
            >
              <p className="text-white">Initializing camera...</p>
            </div>
          </div>
        )}
        
        <div className="flex justify-between">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
          {error && (
            <button
              onClick={() => {
                setError('')
                setIsScanning(false)
                // Retry initialization
                if (scannerRef.current && Quagga) {
                  // Re-trigger useEffect
                  setIsScanning(false)
                }
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
