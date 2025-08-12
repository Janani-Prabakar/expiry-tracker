'use client'

import { useRef, useEffect, useState, useCallback } from 'react'

interface BarcodeScannerProps {
  onDetected: (code: string) => void
  onClose: () => void
}

export default function BarcodeScannerV2({ onDetected, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState('')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [jsQR, setJsQR] = useState<any>(null)
  const [showManualEntry, setShowManualEntry] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [scanningIntervalId, setScanningIntervalId] = useState<NodeJS.Timeout | null>(null)

  // Load jsQR library dynamically
  useEffect(() => {
    let mounted = true
    
    const loadJsQR = async () => {
      try {
        setIsLoading(true)
        console.log('Loading jsQR library...')
        
        // Use a more robust import method
        const module = await import('jsqr')
        const jsQRLib = module.default || module
        
        if (mounted) {
          setJsQR(() => jsQRLib)
          console.log('jsQR loaded successfully', typeof jsQRLib)
        }
      } catch (err) {
        console.error('Failed to load jsQR:', err)
        if (mounted) {
          setError('Failed to load scanner library. Please refresh the page and try again.')
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    if (typeof window !== 'undefined') {
      loadJsQR()
    } else {
      setIsLoading(false)
    }

    return () => {
      mounted = false
    }
  }, [])

  const startCamera = useCallback(async () => {
    try {
      console.log('Starting camera...')
      
      // Check if browser supports camera
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported in this browser')
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      })
      
      if (videoRef.current && mediaStream) {
        videoRef.current.srcObject = mediaStream
        setStream(mediaStream)
        setIsScanning(true)
        console.log('Camera started successfully')
      }
    } catch (err) {
      console.error('Camera access error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(`Unable to access camera: ${errorMessage}. Please check permissions and try again.`)
    }
  }, [])

  const scanBarcode = useCallback(() => {
    if (!jsQR || !videoRef.current || !canvasRef.current || !isScanning) {
      return
    }

    try {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      if (!context || video.readyState !== video.HAVE_ENOUGH_DATA) {
        return
      }

      // Set canvas dimensions to match video
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      })

      if (code && code.data) {
        console.log('Barcode detected:', code.data)
        onDetected(code.data)
        stopCamera()
        return
      }
    } catch (err) {
      console.error('Scanning error:', err)
      // Don't stop scanning on errors, just continue
    }
  }, [jsQR, isScanning, onDetected])

  const stopCamera = useCallback(() => {
    console.log('Stopping camera...')
    
    // Clear scanning interval
    if (scanningIntervalId) {
      clearInterval(scanningIntervalId)
      setScanningIntervalId(null)
    }
    
    // Stop camera stream
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop()
        console.log('Camera track stopped')
      })
      setStream(null)
    }
    
    setIsScanning(false)
  }, [stream, scanningIntervalId])

  useEffect(() => {
    if (jsQR && !stream && !error && !isLoading && !showManualEntry) {
      startCamera()
    }
  }, [jsQR, stream, error, isLoading, showManualEntry, startCamera])

  useEffect(() => {
    if (isScanning && jsQR && !scanningIntervalId) {
      console.log('Starting scanning interval')
      const intervalId = setInterval(scanBarcode, 100)
      setScanningIntervalId(intervalId)
      
      return () => {
        clearInterval(intervalId)
        setScanningIntervalId(null)
      }
    }
  }, [isScanning, jsQR, scanBarcode, scanningIntervalId])

  useEffect(() => {
    return () => {
      console.log('Component unmounting, stopping camera')
      stopCamera()
    }
  }, [stopCamera])

  const handleClose = () => {
    console.log('Handling close')
    stopCamera()
    onClose()
  }

  const handleRetry = () => {
    console.log('Retrying camera access')
    setError('')
    setIsScanning(false)
    stopCamera()
    setTimeout(() => {
      if (jsQR) {
        startCamera()
      }
    }, 100)
  }

  if (isLoading || !jsQR) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Loading Barcode Scanner</h3>
            <button
              onClick={handleClose}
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
          <h3 className="text-lg font-semibold">Scan Barcode / QR Code</h3>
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
            
            {/* Demo Mode Button */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-blue-800 text-sm mb-2">Can't access camera? Try demo mode:</p>
              <button
                onClick={() => {
                  // Simulate barcode detection with demo data
                  const demoCodes = [
                    '1234567890123',
                    '0987654321098', 
                    '5551234567890',
                    '1111222233334'
                  ]
                  const randomCode = demoCodes[Math.floor(Math.random() * demoCodes.length)]
                  onDetected(randomCode)
                  stopCamera()
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm mr-2"
              >
                Use Demo Barcode
              </button>
              <button
                onClick={() => setShowManualEntry(true)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
              >
                Enter Manually
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center mb-4">
            <p className="text-gray-600 mb-2">Position the barcode or QR code within the camera view</p>
            <p className="text-sm text-gray-500 mb-4">Supports most barcode and QR code formats</p>
            <div className="relative border-2 border-dashed border-gray-300 rounded-lg min-h-[300px] flex items-center justify-center bg-black overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }} // Mirror the video
              />
              <canvas
                ref={canvasRef}
                className="hidden"
              />
              {!isScanning && !error && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Starting camera...</p>
                  </div>
                </div>
              )}
              {isScanning && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Scanning overlay */}
                  <div className="absolute inset-0 border-2 border-green-500 opacity-50">
                    <div className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-green-500"></div>
                    <div className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-green-500"></div>
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-l-2 border-b-2 border-green-500"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-r-2 border-b-2 border-green-500"></div>
                  </div>
                  {/* Scanning line animation */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-green-500 animate-pulse"></div>
                </div>
              )}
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
          <div className="space-x-2">
            <button
              onClick={() => setShowManualEntry(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Enter Code Manually
            </button>
            {error && (
              <button
                onClick={handleRetry}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Manual Entry Modal */}
      {showManualEntry && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96 mx-4">
            <h4 className="text-lg font-semibold mb-4">Enter Barcode Manually</h4>
            <form onSubmit={(e) => {
              e.preventDefault()
              if (manualCode.trim()) {
                onDetected(manualCode.trim())
                stopCamera()
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Barcode / UPC / EAN
                </label>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter barcode number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the numeric code found under the barcode
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowManualEntry(false)
                    setManualCode('')
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!manualCode.trim()}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
