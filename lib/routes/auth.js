const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const connectDB = require('../mongodb.js');
const User = require('../models/User.js');
const { parseJsonBody, sendJson, sendError } = require('../middleware/json.js');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.startsWith('your-'));
const googleClient = isGoogleConfigured ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

function signToken(user) {
  return jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}

async function handleRegister(req, res) {
  try {
    const body = await parseJsonBody(req);
    const { name, email, password } = body;

    if (!name || !email || !password) {
      sendJson(res, 400, { error: 'Name, email, and password are required' });
      return;
    }

    if (password.length < 6) {
      sendJson(res, 400, { error: 'Password must be at least 6 characters' });
      return;
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      sendJson(res, 400, { error: 'User already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    sendJson(res, 201, {
      message: 'User registered successfully',
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('Register error:', error);
    sendError(res, error);
  }
}

async function handleLogin(req, res) {
  try {
    const body = await parseJsonBody(req);
    const { email, password } = body;

    if (!email || !password) {
      sendJson(res, 400, { error: 'Email and password are required' });
      return;
    }

    await connectDB();

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) {
      sendJson(res, 401, { error: 'Invalid credentials' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      sendJson(res, 401, { error: 'Invalid credentials' });
      return;
    }

    sendJson(res, 200, {
      message: 'Login successful',
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, error);
  }
}

async function handleGoogleAuth(req, res) {
  try {
    const body = await parseJsonBody(req);
    let { idToken, googleId, name, email, avatar } = body;

    if (googleClient && idToken) {
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken,
          audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        googleId = payload.sub;
        email = payload.email || email;
        name = payload.name || name;
        avatar = payload.picture || avatar;
      } catch (verifyError) {
        console.error('Google token verification failed:', verifyError.message);
        sendJson(res, 401, { error: 'Invalid Google token' });
        return;
      }
    } else {
      googleId = googleId || idToken;
    }

    if (!googleId || !email) {
      sendJson(res, 400, { error: 'Google ID token and email are required' });
      return;
    }

    await connectDB();

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      let changed = false;
      if (user.googleId !== googleId) {
        user.googleId = googleId;
        changed = true;
      }
      if (avatar && !user.avatar) {
        user.avatar = avatar;
        changed = true;
      }
      if (changed) await user.save();
    } else {
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        googleId,
        avatar,
      });
    }

    sendJson(res, 200, {
      message: 'Google authentication successful',
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('Google auth error:', error);
    sendError(res, error);
  }
}

async function handleGithubAuth(req, res) {
  try {
    const body = await parseJsonBody(req);
    const { githubId, name, email, avatar } = body;

    if (!githubId || !email) {
      sendJson(res, 400, { error: 'GitHub ID and email are required' });
      return;
    }

    await connectDB();

    let user = await User.findOne({ $or: [{ githubId: String(githubId) }, { email }] });

    if (user) {
      let changed = false;
      if (user.githubId !== String(githubId)) {
        user.githubId = String(githubId);
        changed = true;
      }
      if (avatar && !user.avatar) {
        user.avatar = avatar;
        changed = true;
      }
      if (changed) await user.save();
    } else {
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        githubId: String(githubId),
        avatar,
      });
    }

    sendJson(res, 200, {
      message: 'GitHub authentication successful',
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error('GitHub auth error:', error);
    sendError(res, error);
  }
}

async function handleGetMe(req, res) {
  try {
    await connectDB();
    const user = await User.findById(req.user.userId).populate('bookings');

    if (!user) {
      sendJson(res, 404, { error: 'User not found' });
      return;
    }

    sendJson(res, 200, {
      user: {
        ...publicUser(user),
        bookings: user.bookings,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error('Get me error:', error);
    sendError(res, error);
  }
}

module.exports = {
  handleRegister,
  handleLogin,
  handleGoogleAuth,
  handleGithubAuth,
  handleGetMe,
};
