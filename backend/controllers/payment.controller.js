const Booking = require('../models/Booking.model');
const { AppError } = require('../middleware/error.middleware');

// ─── Process Payment (Simulated) ─────────────────────────────────────────────
// In a real app, this is where you'd call a payment gateway (Razorpay, PayU, etc.)
// For now, we accept the card details on the frontend (UI only — not stored),
// and simply mark the booking as paid.

exports.processPayment = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate('movie', 'title');

    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }

    // Only the booking owner can pay
    if (booking.user.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to pay for this booking.', 403));
    }

    if (booking.paymentStatus === 'paid') {
      return next(new AppError('This booking has already been paid.', 400));
    }

    if (booking.bookingStatus === 'cancelled') {
      return next(new AppError('Cannot pay for a cancelled booking.', 400));
    }

    // Simulate a small processing delay (like a real gateway would have)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Generate a fake transaction ID for reference
    const transactionId = `TXN-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    // Mark booking as paid and confirmed
    booking.paymentStatus = 'paid';
    booking.bookingStatus = 'confirmed';
    booking.paymentIntentId = transactionId; // store transaction ref
    await booking.save();

    console.log(`✅ Payment processed: ${transactionId} for booking ${booking.bookingReference}`);

    res.json({
      success: true,
      message: 'Payment successful! Your booking is confirmed.',
      transactionId,
      booking: {
        id: booking._id,
        bookingReference: booking.bookingReference,
        paymentStatus: booking.paymentStatus,
        bookingStatus: booking.bookingStatus,
        totalAmount: booking.totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Payment Status ───────────────────────────────────────────────────────

exports.getPaymentStatus = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).select(
      'paymentStatus bookingStatus bookingReference totalAmount user'
    );

    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }

    if (booking.user?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized.', 403));
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};
