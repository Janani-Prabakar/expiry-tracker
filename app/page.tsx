export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-gradient-to-r from-green-600 to-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">EA</span>
              </div>
              <span className="text-xl font-bold text-gray-900">
                Expiry Alert Hub
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <a
                href="/login"
                className="text-gray-700 hover:text-green-600 px-3 py-2 text-sm font-medium"
              >
                Sign in
              </a>
              <a
                href="/register"
                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Get Started
              </a>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
              <span className="block">Never let</span>
              <span className="block bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">
                food, medicine,
              </span>
              <span className="block">or money go to waste</span>
            </h1>

            <p className="mt-6 max-w-3xl mx-auto text-xl sm:text-2xl text-gray-600 leading-relaxed">
              The all-in-one expiry tracking system for your groceries, medicines, 
              warranties, and subscriptions. Get smart reminders before anything expires.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/login"
                className="bg-green-600 hover:bg-green-700 text-white font-medium text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
              >
                Start Tracking Free
              </a>
              <a
                href="#features"
                className="bg-white hover:bg-gray-50 text-gray-700 font-medium text-lg px-8 py-4 rounded-xl border border-gray-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
              >
                See How It Works
              </a>
            </div>

            <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Free to start</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Works offline</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to track expiry dates
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From groceries to warranties, medicines to subscriptions - track everything in one place
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Multiple Input Methods
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Add items manually, scan barcodes, or upload receipts with OCR
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">🔔</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Smart Reminders
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Customizable alerts via email, WhatsApp, and push notifications
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Family Sharing
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Share with family members and get everyone notified
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">🏢</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Business Mode
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Bulk inventory tracking for shops, pharmacies, and restaurants
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">👨‍🍳</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Recipe Suggestions
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Get cooking ideas for items about to expire
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">📶</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Offline Support
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Works without internet, syncs when you're back online
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-green-600 to-green-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to stop wasting money?
          </h2>
          <p className="text-xl text-green-100 mb-10 max-w-3xl mx-auto">
            Join thousands of users who are saving money and reducing waste with smart expiry tracking.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/login"
              className="bg-white text-green-600 hover:bg-gray-50 font-semibold py-4 px-8 rounded-xl shadow-lg transition-colors duration-200"
            >
              Start Free Today
            </a>
            <a
              href="/demo"
              className="border-2 border-white text-white hover:bg-white hover:text-green-600 font-semibold py-4 px-8 rounded-xl transition-colors duration-200"
            >
              Watch Demo
            </a>
          </div>
          <p className="text-green-100 text-sm mt-6">
            No credit card required • Free forever plan available
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="h-8 w-8 bg-gradient-to-r from-green-600 to-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">EA</span>
              </div>
              <span className="text-xl font-bold text-white">
                Expiry Alert Hub
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Never let food, medicine, or money go to waste. The smartest way to track expiry dates.
            </p>
            <p className="text-gray-400 text-sm">
              © 2025 Expiry Alert Hub. All rights reserved. Made with ❤️ to reduce food waste.
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
