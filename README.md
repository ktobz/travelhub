# TravelHub - Travel Booking Application

A modern travel booking application with authentication, RESTful APIs, and a luxurious glass morphism UI.

## Features

- **Authentication System**
  - Email/password registration and login
  - Google OAuth integration
  - GitHub OAuth integration
  - JWT token-based authentication

- **RESTful API (Node.js Native Server)**
  - User management endpoints
  - Booking management endpoints
  - Protected routes with JWT middleware
  - CORS enabled

- **Frontend (Next.js)**
  - Modern, responsive UI
  - Glass morphism effects
  - Flight, hotel, train, and bus booking interfaces
  - Premium design with Tailwind CSS

- **Database**
  - MongoDB with Mongoose models
  - User and Booking schemas

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd travel-booking-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up MongoDB:
- Install MongoDB locally or use MongoDB Atlas
- Ensure MongoDB is running on `localhost:27017` or update the connection string in `.env`

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
MONGODB_URI=mongodb://localhost:27017/travelhub
API_PORT=5000
API_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000
JWT_SECRET=your-secret-key-change-in-production
NEXTAUTH_SECRET=your-nextauth-secret-change-in-production
NEXTAUTH_URL=http://localhost:3001
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

### Setting up OAuth Providers

**Google OAuth:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3001/api/auth/callback/google`
6. Copy Client ID and Client Secret to `.env`

**GitHub OAuth:**
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:3001/api/auth/callback/github`
4. Copy Client ID and Client Secret to `.env`

## Running the Application

### Start MongoDB (if running locally)
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### Start the API Server (Node.js)
```bash
npm run api
```
The API server will run on `http://localhost:5000`

### Start the Next.js Frontend
In a new terminal:
```bash
npm run dev
```
The frontend will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google` - Google OAuth callback
- `POST /api/auth/github` - GitHub OAuth callback
- `GET /api/auth/me` - Get current user (requires auth)
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile (requires auth)
- `GET /api/users/:id/bookings` - Get user bookings

### Bookings
- `POST /api/bookings` - Create booking (requires auth)
- `GET /api/bookings` - List all bookings (with filters)
- `GET /api/bookings/:id` - Get booking details
- `PUT /api/bookings/:id` - Update booking (requires auth)
- `DELETE /api/bookings/:id` - Cancel booking (requires auth)

## Project Structure

```
travel-booking-app/
├── components/
│   ├── Footer.jsx          # Footer component with glass effect
│   └── Navbar.jsx          # Navigation with glass effect
├── lib/
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication middleware
│   │   └── cors.js         # CORS middleware
│   ├── models/
│   │   ├── Booking.js      # Booking Mongoose model
│   │   └── User.js         # User Mongoose model
│   ├── mongodb.js          # MongoDB connection
│   └── routes/
│       ├── auth.js         # Auth route handlers
│       ├── bookings.js     # Booking route handlers
│       └── users.js        # User route handlers
├── pages/
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth].js  # NextAuth configuration
│   ├── auth/
│   │   ├── signin.jsx      # Login page
│   │   └── signup.jsx      # Registration page
│   ├── flights/            # Flight booking pages
│   ├── hotels.jsx          # Hotels page
│   ├── index.jsx           # Home page
│   └── ...
├── server.js               # Native Node.js HTTP server
├── styles/
│   └── globals.css         # Global styles with glass morphism
└── package.json
```

## Glass Morphism UI

The application features glass morphism effects throughout:
- `.glass` - Basic glass effect
- `.glass-dark` - Dark glass effect for footer
- `.glass-card` - Glass effect for cards
- `.glass-nav` - Glass effect for navigation
- `.glass-input` - Glass effect for form inputs

## Development

### Adding New API Endpoints

1. Create handler function in `lib/routes/`
2. Add route in `server.js`
3. Add middleware if needed (auth, CORS)

### Adding New Pages

1. Create page in `pages/`
2. Use existing components (Navbar, Footer)
3. Apply glass morphism classes for consistency

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify MongoDB is on port 27017

**OAuth Not Working:**
- Verify callback URLs match in OAuth provider settings
- Check Client ID and Secret in `.env`
- Ensure NEXTAUTH_URL is set correctly

**Port Already in Use:**
- Change API_PORT in `.env`
- Change Next.js port in package.json dev script

## License

MIT
