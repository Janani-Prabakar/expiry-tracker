# Expiry Alert Hub

**Tagline: "Never let food, medicine, or money go to waste."**

A comprehensive expiry tracking system that helps users manage expiry dates for various items including food, medicine, warranties, insurance, and subscriptions.

## 🚀 Features

### Core Features
- **Multiple Input Methods**: Add items manually, scan barcodes, or upload receipts with OCR
- **Smart Reminders**: Customizable alerts via email, WhatsApp, and push notifications
- **Color-coded Dashboard**: Green (Safe), Yellow (Expiring Soon), Red (Expired)
- **Family Sharing**: Multi-user access with different permission levels
- **Business Mode**: Bulk inventory tracking for shops, pharmacies, and restaurants
- **Offline Support**: Works without internet, syncs when online

### Advanced Features
- **Recipe Suggestions**: Get cooking ideas for items about to expire
- **Donation Reminders**: Alerts to donate items before expiry
- **Analytics**: Track waste reduction, spending patterns, and trends
- **Category Management**: Organize items by type (Groceries, Medicine, Cosmetics, etc.)
- **Barcode Scanning**: Auto-fetch product information from databases
- **OCR Processing**: Extract expiry dates from receipt photos

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React Context API
- **Camera Integration**: Web Camera API for barcode scanning
- **PWA Features**: Service workers for offline functionality

### Backend (Planned)
- **Server**: Node.js with Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with refresh mechanism
- **File Storage**: AWS S3 or Cloudinary for images
- **OCR Service**: Google Cloud Vision API
- **Notifications**: SendGrid (Email), Twilio (WhatsApp), FCM (Push)

### Third-party Integrations
- **Barcode Database**: OpenFoodFacts, UPC Database
- **Recipe API**: Spoonacular or Edamam
- **Maps**: Google Maps for donation centers
- **Payment**: Stripe for premium features

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ExpiryTracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Install additional Tailwind CSS plugins**
   ```bash
   npm install @tailwindcss/forms @tailwindcss/typography
   ```

4. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/expiry_tracker"
   
   # Authentication
   JWT_SECRET="your-super-secret-jwt-key"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key"
   
   # External APIs
   GOOGLE_CLOUD_VISION_API_KEY="your-google-cloud-vision-key"
   OPENFOODFACTS_API_URL="https://world.openfoodfacts.org/api/v0"
   SPOONACULAR_API_KEY="your-spoonacular-api-key"
   
   # Notifications
   SENDGRID_API_KEY="your-sendgrid-api-key"
   TWILIO_ACCOUNT_SID="your-twilio-account-sid"
   TWILIO_AUTH_TOKEN="your-twilio-auth-token"
   FIREBASE_PROJECT_ID="your-firebase-project-id"
   
   # Storage
   AWS_ACCESS_KEY_ID="your-aws-access-key"
   AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
   AWS_S3_BUCKET_NAME="your-s3-bucket-name"
   ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

6. **Open your browser**
   Visit [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
ExpiryTracker/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   ├── globals.css              # Global styles
│   ├── dashboard/               # Dashboard pages
│   ├── login/                   # Authentication pages
│   └── api/                     # API routes
├── src/
│   ├── components/              # React components
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   ├── dashboard/           # Dashboard-specific components
│   │   └── ui/                  # Reusable UI components
│   ├── contexts/                # React contexts
│   │   ├── AuthContext.tsx
│   │   └── NotificationContext.tsx
│   ├── types/                   # TypeScript type definitions
│   ├── lib/                     # Utility functions
│   ├── hooks/                   # Custom React hooks
│   └── utils/                   # Helper functions
├── public/                      # Static assets
├── styles/                      # Additional CSS files
└── docs/                        # Documentation
```

## 🚦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler

## 🎨 Design System

### Color Palette
- **Primary**: Green shades for safe items and primary actions
- **Warning**: Yellow/Orange for items expiring soon
- **Danger**: Red for expired items
- **Safe**: Green variants for items with plenty of time

### Status Colors
- 🟢 **Green**: Safe (>7 days to expiry)
- 🟡 **Yellow**: Expiring Soon (1-7 days)
- 🔴 **Red**: Expired

## 📱 PWA Features

- **Offline Mode**: Full functionality without internet
- **Push Notifications**: Browser and mobile notifications
- **Camera Access**: Barcode scanning on mobile devices
- **Add to Home Screen**: Install as a mobile app

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Data Encryption**: Sensitive data encrypted at rest
- **GDPR Compliance**: Full user data privacy controls
- **Rate Limiting**: API protection against abuse
- **Secure File Upload**: Validated and sanitized image uploads

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Manual Deployment
1. Build the project: `npm run build`
2. Upload to your hosting provider
3. Set up environment variables
4. Configure database and external services

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.expiryalerthub.com](https://docs.expiryalerthub.com)
- **Email**: support@expiryalerthub.com
- **Discord**: [Join our community](https://discord.gg/expiryalerthub)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic UI/UX design
- ✅ Authentication system
- ✅ Item management
- ✅ Basic notifications

### Phase 2
- 🔄 Barcode scanning integration
- 🔄 OCR receipt processing
- 🔄 WhatsApp notifications
- 🔄 Family sharing features

### Phase 3
- 📋 Business/Enterprise features
- 📋 Advanced analytics
- 📋 AI-powered suggestions
- 📋 Mobile app (React Native)

### Phase 4
- 📋 Smart home integration
- 📋 Grocery list generation
- 📋 Community features
- 📋 API for third-party apps

## 🎯 Success Metrics

- **User Engagement**: Daily/Monthly active users
- **Feature Adoption**: Usage of scanning, OCR, sharing features
- **Waste Reduction**: Items saved from expiry
- **User Retention**: Long-term account activity
- **Revenue**: Premium subscription growth

---

**Made with ❤️ to reduce food waste and save money**
