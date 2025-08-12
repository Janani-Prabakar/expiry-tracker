export default function HowItWorks() {
  const steps = [
    {
      step: '1',
      title: 'Add Your Items',
      description: 'Enter items manually, scan barcodes, or upload receipts. Our OCR technology will read expiry dates automatically.',
      icon: '📝'
    },
    {
      step: '2',
      title: 'Set Reminders',
      description: 'Choose when to be reminded - 7 days before, 1 day before, or custom timing that works for you.',
      icon: '⏰'
    },
    {
      step: '3',
      title: 'Get Notified',
      description: 'Receive alerts via email, WhatsApp, or push notifications. Never miss an expiry date again.',
      icon: '🔔'
    },
    {
      step: '4',
      title: 'Take Action',
      description: 'Use items before they expire, get recipe suggestions, or donate to reduce waste.',
      icon: '✅'
    }
  ]

  return (
    <section id="how-it-works" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get started in minutes and start saving money and reducing waste
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="relative mb-8">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step.step}
                </div>
                <div className="text-4xl mb-4">{step.icon}</div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-primary-200 transform -translate-y-1/2"></div>
                )}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <a
            href="/login"
            className="btn-primary text-lg px-8 py-4 rounded-xl inline-block"
          >
            Start Your Free Account
          </a>
        </div>
      </div>
    </section>
  )
}
