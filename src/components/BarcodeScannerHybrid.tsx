'use client'

import { useRef, useEffect, useState, useCallback } from 'react'

interface BarcodeScannerProps {
  onDetected: (code: string) => void
  onClose: () => void
}

export default function BarcodeScannerHybrid({ onDetected, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState('')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [jsQR, setJsQR] = useState<any>(null)
  const [showManualEntry, setShowManualEntry] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [scanningMode, setScanningMode] = useState<'camera' | 'demo' | 'manual'>('camera')

  // Load jsQR library dynamically with error handling
  useEffect(() => {
    let mounted = true
    
    const loadJsQR = async () => {
      try {
        setIsLoading(true)
        console.log('Loading jsQR library...')
        
        const module = await import('jsqr')
        const jsQRLib = module.default || module
        
        if (mounted && typeof jsQRLib === 'function') {
          setJsQR(() => jsQRLib)
          console.log('jsQR loaded successfully')
        } else {
          throw new Error('Invalid jsQR module')
        }
      } catch (err) {
        console.error('Failed to load jsQR:', err)
        if (mounted) {
          setError('Failed to load scanner library.')
          setScanningMode('demo') // Fallback to demo mode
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
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported')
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
      setError('Camera access failed')
      setScanningMode('demo') // Fallback to demo mode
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

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height)

      if (code && code.data) {
        console.log('Barcode detected:', code.data)
        onDetected(code.data)
        stopCamera()
        return
      }
    } catch (err) {
      console.error('Scanning error:', err)
    }
  }, [jsQR, isScanning, onDetected])

  const stopCamera = useCallback(() => {
    console.log('Stopping camera...')
    
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    
    setIsScanning(false)
  }, [stream])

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

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualCode.trim()) {
      onDetected(manualCode.trim())
    }
  }

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  // Auto-start camera when component is ready
  useEffect(() => {
    if (jsQR && !stream && !error && !isLoading && scanningMode === 'camera') {
      startCamera()
    }
  }, [jsQR, stream, error, isLoading, scanningMode, startCamera])

  // Scanning interval
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null
    
    if (isScanning && jsQR) {
      intervalId = setInterval(scanBarcode, 100)
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [isScanning, jsQR, scanBarcode])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Loading Scanner</h3>
            <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading scanner...</p>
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
          <button onClick={handleClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => setScanningMode('camera')}
            className={`px-3 py-1 text-sm rounded ${
              scanningMode === 'camera' 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Camera
          </button>
          <button
            onClick={() => setScanningMode('demo')}
            className={`px-3 py-1 text-sm rounded ${
              scanningMode === 'demo' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Demo
          </button>
          <button
            onClick={() => setScanningMode('manual')}
            className={`px-3 py-1 text-sm rounded ${
              scanningMode === 'manual' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Manual
          </button>
        </div>

        {/* Camera Mode */}
        {scanningMode === 'camera' && (
          <div>
            {error ? (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                <p className="text-red-800 mb-2">{error}</p>
                <p className="text-sm text-red-600">Switch to Demo or Manual mode above.</p>
              </div>
            ) : (
              <div className="text-center mb-4">
                <p className="text-gray-600 mb-2">Position barcode within camera view</p>
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg min-h-[300px] flex items-center justify-center bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover rounded"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  {!isScanning && !error && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-white">Starting camera...</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Demo Mode */}
        {scanningMode === 'demo' && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md mb-4">
            <h4 className="font-medium text-blue-900 mb-2">Demo Mode</h4>
            <p className="text-sm text-blue-800 mb-3">Generate a sample barcode for testing</p>
            <button
              onClick={handleDemo}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Generate Demo Barcode
            </button>
          </div>
        )}

        {/* Manual Mode */}
        {scanningMode === 'manual' && (
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-md mb-4">
            <h4 className="font-medium text-purple-900 mb-2">Manual Entry</h4>
            <form onSubmit={handleManualSubmit}>
              <div className="mb-3">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Enter barcode number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-300"
              >
                Add Product
              </button>
            </form>
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={handleClose}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
