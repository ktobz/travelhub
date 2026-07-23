const http = require('http');
const connectDB = require('./lib/mongodb.js');
const corsMiddleware = require('./lib/middleware/cors.js');
const authMiddleware = require('./lib/middleware/auth.js');
const authHandlers = require('./lib/routes/auth.js');
const userHandlers = require('./lib/routes/users.js');
const bookingHandlers = require('./lib/routes/bookings.js');
const { generateFlights, generateHotels, generateTrains, generateBuses, generateCars, getDestinations } = require('./lib/routes/search.js');
const { searchLocations } = require('./lib/data/locations.js');
const { handleListDeals, handleGetDeal } = require('./lib/routes/deals-api.js');
const { sendJson } = require('./lib/middleware/json.js');

const PORT = process.env.API_PORT || 5000;

async function handleRequest(req, res) {
  // Handle CORS
  if (corsMiddleware(req, res)) {
    return;
  }

  // Parse URL
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  // ---- Search APIs ----
  if (pathname === '/api/locations/search' && req.method === 'GET') {
    const query = url.searchParams.get('q') || '';
    const results = searchLocations(query);
    sendJson(res, 200, { locations: results });
    return;
  }

  if (pathname === '/api/search/flights' && req.method === 'GET') {
    const params = Object.fromEntries(url.searchParams);
    sendJson(res, 200, { results: generateFlights(params) });
    return;
  }

  if (pathname === '/api/search/hotels' && req.method === 'GET') {
    const params = Object.fromEntries(url.searchParams);
    sendJson(res, 200, { results: generateHotels(params) });
    return;
  }

  if (pathname === '/api/search/trains' && req.method === 'GET') {
    const params = Object.fromEntries(url.searchParams);
    sendJson(res, 200, { results: generateTrains(params) });
    return;
  }

  if (pathname === '/api/search/buses' && req.method === 'GET') {
    const params = Object.fromEntries(url.searchParams);
    sendJson(res, 200, { results: generateBuses(params) });
    return;
  }

  if (pathname === '/api/search/cars' && req.method === 'GET') {
    const params = Object.fromEntries(url.searchParams);
    sendJson(res, 200, { results: generateCars(params) });
    return;
  }

  if (pathname === '/api/destinations' && req.method === 'GET') {
    sendJson(res, 200, { destinations: getDestinations() });
    return;
  }

  if (pathname === '/api/deals' && req.method === 'GET') {
    await handleListDeals(req, res);
    return;
  }

  if (pathname.match(/^\/api\/deals\/[^/]+$/) && req.method === 'GET') {
    await handleGetDeal(req, res);
    return;
  }

  // ---- Auth routes ----
  if (pathname === '/api/auth/register' && req.method === 'POST') {
    await authHandlers.handleRegister(req, res);
    return;
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    await authHandlers.handleLogin(req, res);
    return;
  }

  if (pathname === '/api/auth/google' && req.method === 'POST') {
    await authHandlers.handleGoogleAuth(req, res);
    return;
  }

  if (pathname === '/api/auth/github' && req.method === 'POST') {
    await authHandlers.handleGithubAuth(req, res);
    return;
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    if (authMiddleware(req, res)) {
      await authHandlers.handleGetMe(req, res);
    }
    return;
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Logout successful' }));
    return;
  }

  // User routes
  if (pathname.match(/^\/api\/users\/[^/]+$/) && req.method === 'GET') {
    await userHandlers.handleGetUser(req, res);
    return;
  }

  if (pathname.match(/^\/api\/users\/[^/]+$/) && req.method === 'PUT') {
    if (authMiddleware(req, res)) {
      await userHandlers.handleUpdateUser(req, res);
    }
    return;
  }

  if (pathname.match(/^\/api\/users\/[^/]+\/bookings$/) && req.method === 'GET') {
    await userHandlers.handleGetUserBookings(req, res);
    return;
  }

  // Booking routes
  if (pathname === '/api/bookings' && req.method === 'POST') {
    if (authMiddleware(req, res)) {
      await bookingHandlers.handleCreateBooking(req, res);
    }
    return;
  }

  if (pathname === '/api/bookings' && req.method === 'GET') {
    await bookingHandlers.handleListBookings(req, res);
    return;
  }

  if (pathname.match(/^\/api\/bookings\/[^/]+$/) && req.method === 'GET') {
    await bookingHandlers.handleGetBooking(req, res);
    return;
  }

  if (pathname.match(/^\/api\/bookings\/[^/]+$/) && req.method === 'PUT') {
    if (authMiddleware(req, res)) {
      await bookingHandlers.handleUpdateBooking(req, res);
    }
    return;
  }

  if (pathname.match(/^\/api\/bookings\/[^/]+$/) && req.method === 'DELETE') {
    if (authMiddleware(req, res)) {
      await bookingHandlers.handleDeleteBooking(req, res);
    }
    return;
  }

  // 404 for unknown routes
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
}

const server = http.createServer(async (req, res) => {
  const start = Date.now();

  res.on('finish', () => {
    console.log(`${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
  });

  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error('Unhandled error:', error);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
  }
});

// Connect to MongoDB before starting server
connectDB().then(() => {
  console.log('Connected to MongoDB');
  
  server.listen(PORT, () => {
    console.log(`API Server running on port ${PORT}`);
    console.log(`API endpoints available at http://localhost:${PORT}/api`);
  });
}).catch((error) => {
  console.error('Failed to connect to MongoDB:', error);
  process.exit(1);
});

server.on('error', (error) => {
  console.error('Server error:', error);
});

module.exports = server;
