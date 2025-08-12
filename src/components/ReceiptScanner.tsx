'use client'

import { useState, useRef } from 'react'
import { createWorker } from 'tesseract.js'

interface ReceiptScannerProps {
  onItemsDetected: (items: Array<{name: string, date?: string}>) => void
  onClose: () => void
}

export default function ReceiptScanner({ onItemsDetected, onClose }: ReceiptScannerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [extractedText, setExtractedText] = useState('')
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file)
      setError('') // Clear any previous errors
      
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const processDemoReceipt = () => {
    const demoReceiptText = `
    GROCERY MART
    123 Main Street
    
    MILK 2% 1 GAL         $3.49
    BREAD WHOLE WHEAT     $2.99
    EGGS LARGE DOZEN      $4.29
    BANANA ORGANIC        $1.89
    CHICKEN BREAST        $8.99
    YOGURT GREEK          $5.49
    
    SUBTOTAL              $27.14
    TAX                   $2.17
    TOTAL                 $29.31
    
    Thank you for shopping!
    `
    
    setExtractedText(demoReceiptText)
    const items = parseReceiptText(demoReceiptText)
    
    if (items.length > 0) {
      onItemsDetected(items)
    } else {
      setError('Demo receipt processing failed.')
    }
  }

  const processReceipt = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setProgress(0)
    
    try {
      const worker = await createWorker('eng')
      
      // Set up progress tracking
      worker.setParameters({
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100))
          }
        }
      })

      const { data: { text } } = await worker.recognize(selectedFile)
      setExtractedText(text)
      
      // Parse the text to extract items
      const items = parseReceiptText(text)
      
      await worker.terminate()
      setIsProcessing(false)
      
      if (items.length > 0) {
        onItemsDetected(items)
      } else {
        setError('No grocery items could be detected in this image. Please ensure you uploaded a clear receipt image with visible product names and prices.')
      }
    } catch (error) {
      console.error('OCR Error:', error)
      setIsProcessing(false)
      setError('Error processing receipt. Please try again with a clearer image.')
    }
  }

  const parseReceiptText = (text: string): Array<{name: string, date?: string}> => {
    const lines = text.split('\n').filter(line => line.trim().length > 0)
    const items: Array<{name: string, date?: string}> = []
    
    // More specific patterns that are likely to be on receipts
    const receiptIndicators = [
      /store|market|shop|grocery|retail/i,
      /receipt|invoice|bill/i,
      /total|subtotal|tax|amount/i,
      /\$\d+\.\d{2}|\d+\.\d{2}$/,  // Price patterns
      /qty|quantity|price|unit/i,
      /date|time/i
    ]
    
    // Check if this looks like a receipt at all
    const hasReceiptIndicators = receiptIndicators.some(pattern => 
      text.match(pattern)
    )
    
    if (!hasReceiptIndicators) {
      console.log('No receipt indicators found in text')
      return []
    }
    
    // More specific food/product patterns with better context
    const productPatterns = [
      // Food items with common receipt formatting
      /(?:^|\s)(milk|bread|eggs|cheese|butter|yogurt|chicken|beef|fish|meat)(?:\s|$)/i,
      /(?:^|\s)(apple|banana|orange|tomato|potato|onion|carrot|lettuce)(?:\s|$)/i,
      /(?:^|\s)(rice|pasta|cereal|flour|sugar|salt|pepper)(?:\s|$)/i,
      /(?:^|\s)(water|juice|soda|coffee|tea)(?:\s|$)/i,
      /(?:^|\s)(soap|shampoo|toothpaste|detergent)(?:\s|$)/i,
      // Product lines that have price indicators
      /^[A-Z][A-Z\s]+.*\$\d+\.\d{2}/,
      /^[A-Z][A-Z\s]+.*\d+\.\d{2}$/
    ]
    
    // Look for date patterns
    const datePattern = /(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}-\d{1,2}-\d{2,4})/
    const foundDate = text.match(datePattern)?.[0]
    
    lines.forEach(line => {
      const cleanLine = line.trim()
      
      // Skip clearly non-product lines
      if (cleanLine.length < 3) return
      if (cleanLine.match(/^(total|subtotal|tax|change|cash|card|credit|debit|thank|receipt|store|address|phone|date|time)[\s:]?/i)) return
      if (cleanLine.match(/^\d+$|^[\d\s\-\.\/]+$/)) return // Only numbers or dates
      if (cleanLine.match(/^[^a-zA-Z]*$/)) return // No letters at all
      
      // Look for lines that match product patterns
      const matchesProduct = productPatterns.some(pattern => pattern.test(cleanLine))
      
      // Or lines that look like product entries (item name + price)
      const hasPrice = /\$\d+\.\d{2}|\d+\.\d{2}$/.test(cleanLine)
      const hasItemName = /^[A-Za-z][A-Za-z\s]+/.test(cleanLine) && cleanLine.length > 3
      const looksLikeProductLine = hasItemName && hasPrice
      
      if (matchesProduct || looksLikeProductLine) {
        // Clean up the item name
        let itemName = cleanLine
          .replace(/\$\d+\.\d{2}|\d+\.\d{2}$/g, '') // Remove prices at end
          .replace(/\s*qty\s*\d+/gi, '') // Remove quantity
          .replace(/\s+/g, ' ') // Normalize whitespace
          .trim()
        
        // Additional validation - ensure it looks like a real product name
        if (itemName.length > 2 && 
            itemName.length < 50 && // Not too long
            /[a-zA-Z]/.test(itemName) && // Contains letters
            !itemName.match(/^(and|or|the|a|an|in|on|at|by|for|with|without)$/i)) { // Not just common words
          
          items.push({
            name: itemName,
            date: foundDate
          })
        }
      }
    })
    
    // Final validation - if we found very few items and no clear receipt structure,
    // it might be a false positive
    if (items.length === 0) {
      console.log('No valid product items found in receipt text')
    } else if (items.length < 2 && !text.match(/total|subtotal|\$\d+\.\d{2}/i)) {
      console.log('Found few items without clear receipt structure, might be false positive')
      return []
    }
    
    return items.slice(0, 10) // Limit to 10 items to avoid overwhelming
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
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error processing receipt</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                    <div className="mt-3">
                      <p className="font-medium">Troubleshooting tips:</p>
                      <ul className="mt-1 list-disc list-inside space-y-1">
                        <li>Ensure the image shows a real receipt with product names and prices</li>
                        <li>Try a clearer, higher resolution image</li>
                        <li>Make sure the receipt text is clearly visible and not blurry</li>
                        <li>Check that the image file isn't corrupted</li>
                        <li>Use the demo button below to test the functionality</li>
                      </ul>
                    </div>
                  </div>
                  <div className="mt-4">
                    <button
                      onClick={() => setError('')}
                      className="text-sm bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {!selectedFile ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="mt-4">
                <label htmlFor="receipt-upload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">
                    Upload a receipt image
                  </span>
                  <span className="mt-1 block text-sm text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </span>
                </label>
                <input
                  id="receipt-upload"
                  ref={fileInputRef}
                  type="file"
                  className="sr-only"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-md">
                <p className="text-xs text-blue-800 mb-2"><strong>Tips for best results:</strong></p>
                <ul className="text-xs text-blue-700 text-left space-y-1">
                  <li>• Upload actual receipt images with visible product names and prices</li>
                  <li>• Ensure good lighting and clear text</li>
                  <li>• Keep the receipt flat and straight</li>
                  <li>• Avoid shadows and glare</li>
                  <li>• Higher resolution images work better</li>
                </ul>
              </div>
              <div className="mt-6 space-x-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
                >
                  Select Image
                </button>
                <button
                  type="button"
                  onClick={processDemoReceipt}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                >
                  Try Demo Receipt
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-2">Receipt Image</h4>
                {preview && (
                  <img
                    src={preview}
                    alt="Receipt preview"
                    className="w-full h-64 object-contain border rounded-lg"
                  />
                )}
                <div className="mt-4 space-y-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Change Image
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="sr-only"
                    accept="image/*"
                    onChange={handleFileSelect}
                  />
                  <button
                    onClick={processDemoReceipt}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Try Demo Receipt Instead
                  </button>
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-2">Processing</h4>
                {isProcessing ? (
                  <div className="space-y-4">
                    <div className="text-sm text-gray-600">
                      Extracting text from receipt... {progress}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                    </div>
                  </div>
                ) : extractedText ? (
                  <div className="space-y-4">
                    <div className="text-sm text-green-600 font-medium">
                      ✓ Text extraction complete
                    </div>
                    <div className="bg-gray-50 p-3 rounded-md max-h-40 overflow-y-auto">
                      <pre className="text-xs whitespace-pre-wrap">{extractedText}</pre>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <button
                      onClick={processReceipt}
                      className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                    >
                      Process Receipt
                    </button>
                    <p className="mt-2 text-sm text-gray-500">
                      Click to extract items from the receipt
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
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
