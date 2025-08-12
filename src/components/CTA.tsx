export default function CTA() {
  return (
    <section className="py-24 bg-gradient-to-r from-primary-600 to-primary-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
          Ready to stop wasting money?
        </h2>
        <p className="text-xl text-primary-100 mb-10 max-w-3xl mx-auto">
          Join thousands of users who are saving money and reducing waste with smart expiry tracking.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/login"
            className="bg-white text-primary-600 hover:bg-gray-50 font-semibold py-4 px-8 rounded-xl shadow-lg transition-colors duration-200"
          >
            Start Free Today
          </a>
          <a
            href="/demo"
            className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-4 px-8 rounded-xl transition-colors duration-200"
          >
            Watch Demo
          </a>
        </div>
        <p className="text-primary-100 text-sm mt-6">
          No credit card required • Free forever plan available
        </p>
      </div>
    </section>
  )
}
