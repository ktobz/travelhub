const connectDB = require('../mongodb.js');
const Booking = require('../models/Booking.js');
const User = require('../models/User.js');
const { parseJsonBody, sendJson, sendError } = require('../middleware/json.js');

function isOwner(req, ownerId) {
  return !req.user || String(ownerId) === req.user.userId;
}

async function handleCreateBooking(req, res) {
  try {
    const body = await parseJsonBody(req);
    const { type, details, totalPrice } = body;
    const userId = body.userId || (req.user && req.user.userId);

    if (body.userId && req.user && body.userId !== req.user.userId) {
      sendJson(res, 403, { error: 'Cannot create bookings for another user' });
      return;
    }

    if (!userId || !type || !details || !totalPrice) {
      sendJson(res, 400, { error: 'userId, type, details, and totalPrice are required' });
      return;
    }

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      sendJson(res, 404, { error: 'User not found' });
      return;
    }

    const booking = await Booking.create({
      userId,
      type,
      details,
      totalPrice,
      status: 'pending',
    });

    user.bookings.push(booking._id);
    await user.save();

    sendJson(res, 201, {
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    console.error('Create booking error:', error);
    sendError(res, error);
  }
}

async function handleGetBooking(req, res) {
  try {
    const bookingId = req.url.split('?')[0].split('/').pop();

    await connectDB();
    const booking = await Booking.findById(bookingId).populate('userId');

    if (!booking) {
      sendJson(res, 404, { error: 'Booking not found' });
      return;
    }

    sendJson(res, 200, { booking });
  } catch (error) {
    console.error('Get booking error:', error);
    sendError(res, error);
  }
}

async function handleUpdateBooking(req, res) {
  try {
    const bookingId = req.url.split('?')[0].split('/').pop();
    const body = await parseJsonBody(req);
    const { status, payment } = body;

    await connectDB();

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      sendJson(res, 404, { error: 'Booking not found' });
      return;
    }

    if (!isOwner(req, booking.userId)) {
      sendJson(res, 403, { error: 'Not authorized to update this booking' });
      return;
    }

    if (status) booking.status = status;
    if (payment) booking.payment = { ...booking.payment, ...payment };

    await booking.save();

    sendJson(res, 200, {
      message: 'Booking updated successfully',
      booking,
    });
  } catch (error) {
    console.error('Update booking error:', error);
    sendError(res, error);
  }
}

async function handleDeleteBooking(req, res) {
  try {
    const bookingId = req.url.split('?')[0].split('/').pop();

    await connectDB();
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      sendJson(res, 404, { error: 'Booking not found' });
      return;
    }

    if (!isOwner(req, booking.userId)) {
      sendJson(res, 403, { error: 'Not authorized to cancel this booking' });
      return;
    }

    await User.findByIdAndUpdate(booking.userId, {
      $pull: { bookings: bookingId },
    });

    await Booking.findByIdAndDelete(bookingId);

    sendJson(res, 200, { message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Delete booking error:', error);
    sendError(res, error);
  }
}

async function handleListBookings(req, res) {
  try {
    await connectDB();

    const url = new URL(req.url, `http://${req.headers.host}`);
    const userId = url.searchParams.get('userId');
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');

    const query = {};
    if (userId) query.userId = userId;
    if (status) query.status = status;
    if (type) query.type = type;

    const bookings = await Booking.find(query).populate('userId').sort({ createdAt: -1 });

    sendJson(res, 200, { bookings });
  } catch (error) {
    console.error('List bookings error:', error);
    sendError(res, error);
  }
}

module.exports = {
  handleCreateBooking,
  handleGetBooking,
  handleUpdateBooking,
  handleDeleteBooking,
  handleListBookings,
};
