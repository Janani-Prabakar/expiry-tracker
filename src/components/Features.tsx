export default function Features() {
  const features = [
    {
      title: 'Multiple Input Methods',
      description: 'Add items manually, scan barcodes, or upload receipts with OCR',
      icon: '📱'
    },
    {
      title: 'Smart Reminders',
      description: 'Customizable alerts via email, WhatsApp, and push notifications',
      icon: '🔔'
    },
    {
      title: 'Family Sharing',
      description: 'Share with family members and get everyone notified',
      icon: '👨‍👩‍👧‍👦'
    },
    {
      title: 'Business Mode',
      description: 'Bulk inventory tracking for shops, pharmacies, and restaurants',
      icon: '🏢'
    },
    {
      title: 'Recipe Suggestions',
      description: 'Get cooking ideas for items about to expire',
      icon: '👨‍🍳'
    },
    {
      title: 'Offline Support',
      description: 'Works without internet, syncs when you\'re back online',
      icon: '📶'
    }
  ]

  return (
    <section className="py-24 bg-white">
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
          {features.map((feature, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
