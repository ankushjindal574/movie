const mongoose = require('mongoose');
const Booking = require('../models/Booking.model');
const Showtime = require('../models/Showtime.model');
const { AppError } = require('../middleware/error.middleware');

// ─── Create Booking (initiates payment intent) ────────────────────────────────

exports.createBooking = async (req, res, next) => {
  // Use a MongoDB session for atomic seat reservation
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { showtimeId, seats } = req.body;

    const showtime = await Showtime.findById(showtimeId).session(session);
    if (!showtime || !showtime.isActive) {
      await session.abortTransaction();
      return next(new AppError('Showtime not found or no longer available.', 404));
    }

    // Check if showtime is in the future
    if (new Date(showtime.startTime) <= new Date()) {
      await session.abortTransaction();
      return next(new AppError('Cannot book tickets for a past showtime.', 400));
    }

    // Validate and reserve each requested seat
    const bookedSeats = [];
    let totalAmount = 0;

    for (const requestedSeat of seats) {
      const seat = showtime.seats.find(
        (s) => s.row === requestedSeat.row.toUpperCase() && s.number === requestedSeat.number
      );

      if (!seat) {
        await session.abortTransaction();
        return next(new AppError(`Seat ${requestedSeat.row}${requestedSeat.number} does not exist.`, 400));
      }

      if (seat.isBooked) {
        await session.abortTransaction();
        return next(new AppError(`Seat ${requestedSeat.row}${requestedSeat.number} is already booked.`, 400));
      }

      // Mark seat as booked
      seat.isBooked = true;
      seat.bookedBy = req.user._id;

      bookedSeats.push({
        row: seat.row,
        number: seat.number,
        type: seat.type,
        price: seat.price,
      });

      totalAmount += seat.price;
    }

    await showtime.save({ session });

    // Create booking record with pending status
    const [booking] = await Booking.create(
      [
        {
          user: req.user._id,
          showtime: showtimeId,
          movie: showtime.movie,
          seats: bookedSeats,
          totalAmount,
          paymentStatus: 'pending',
          bookingStatus: 'pending',
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      booking,
      message: 'Seats reserved. Please complete payment within 10 minutes.',
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// ─── Get User's Bookings ──────────────────────────────────────────────────────

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title posterUrl')
      .populate('showtime', 'startTime theater')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Booking ───────────────────────────────────────────────────────

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('movie', 'title posterUrl duration')
      .populate('showtime', 'startTime endTime theater');

    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }

    // Users can only view their own bookings; admins can view all
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('You are not authorized to view this booking.', 403));
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// ─── Cancel Booking ───────────────────────────────────────────────────────────

exports.cancelBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await Booking.findById(req.params.id).session(session);

    if (!booking) {
      await session.abortTransaction();
      return next(new AppError('Booking not found.', 404));
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      await session.abortTransaction();
      return next(new AppError('You are not authorized to cancel this booking.', 403));
    }

    if (booking.bookingStatus === 'cancelled') {
      await session.abortTransaction();
      return next(new AppError('This booking is already cancelled.', 400));
    }

    // Release seats back in the showtime
    const showtime = await Showtime.findById(booking.showtime).session(session);
    if (showtime) {
      booking.seats.forEach((bookedSeat) => {
        const seat = showtime.seats.find(
          (s) => s.row === bookedSeat.row && s.number === bookedSeat.number
        );
        if (seat) {
          seat.isBooked = false;
          seat.bookedBy = null;
        }
      });
      await showtime.save({ session });
    }

    booking.bookingStatus = 'cancelled';
    booking.cancelledAt = new Date();
    await booking.save({ session });

    await session.commitTransaction();

    res.json({ success: true, message: 'Booking cancelled successfully.', booking });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// ─── Get All Bookings (Admin only) ────────────────────────────────────────────

exports.getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [bookings, total] = await Promise.all([
      Booking.find()
        .populate('user', 'name email')
        .populate('movie', 'title')
        .populate('showtime', 'startTime theater')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      bookings,
    });
  } catch (error) {
    next(error);
  }
};
