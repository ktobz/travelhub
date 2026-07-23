const connectDB = require('../mongodb.js');
const User = require('../models/User.js');
const { parseJsonBody, sendJson, sendError } = require('../middleware/json.js');

async function handleGetUser(req, res) {
  try {
    const userId = req.url.split('?')[0].split('/').pop();

    await connectDB();
    const user = await User.findById(userId).populate('bookings');

    if (!user) {
      sendJson(res, 404, { error: 'User not found' });
      return;
    }

    sendJson(res, 200, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bookings: user.bookings,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    sendError(res, error);
  }
}

async function handleUpdateUser(req, res) {
  try {
    const userId = req.url.split('?')[0].split('/').pop();

    if (req.user && req.user.userId !== userId) {
      sendJson(res, 403, { error: 'Not authorized to update this user' });
      return;
    }

    const body = await parseJsonBody(req);
    const { name, avatar, preferences } = body;

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      sendJson(res, 404, { error: 'User not found' });
      return;
    }

    if (name) user.name = name;
    if (avatar) user.avatar = avatar;
    if (preferences) user.preferences = { ...user.preferences.toObject(), ...preferences };

    await user.save();

    sendJson(res, 200, {
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error('Update user error:', error);
    sendError(res, error);
  }
}

async function handleGetUserBookings(req, res) {
  try {
    const pathParts = req.url.split('?')[0].split('/');
    const userId = pathParts[3];

    await connectDB();
    const user = await User.findById(userId).populate('bookings');

    if (!user) {
      sendJson(res, 404, { error: 'User not found' });
      return;
    }

    sendJson(res, 200, { bookings: user.bookings });
  } catch (error) {
    console.error('Get user bookings error:', error);
    sendError(res, error);
  }
}

module.exports = {
  handleGetUser,
  handleUpdateUser,
  handleGetUserBookings,
};
