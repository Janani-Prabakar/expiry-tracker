export default function Testimonials() {
  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Home Chef',
      content: 'I used to waste so much food! Now I save over $200 monthly by never letting groceries expire.',
      avatar: '👩‍🍳'
    },
    {
      name: 'Dr. Michael Chen',
      role: 'Family Doctor',
      content: 'Perfect for tracking medicine expiry dates. My patients love the WhatsApp reminders.',
      avatar: '👨‍⚕️'
    },
    {
      name: 'Lisa Martinez',
      role: 'Restaurant Owner',
      content: 'Business mode is a game-changer. We track inventory for 3 locations and reduced waste by 40%.',
      avatar: '👩‍💼'
    }
  ]

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Loved by thousands of users
          </h2>
          <p className="text-xl text-gray-600">
            See how people are saving money and reducing waste
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="card">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl mr-4">
                  {testimonial.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{testimonial.name}</h3>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
              <blockquote className="text-gray-700 italic leading-relaxed">
                "{testimonial.content}"
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
