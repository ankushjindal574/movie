const Showtime = require('../models/Showtime.model');
const Movie = require('../models/Movie.model');
const { AppError } = require('../middleware/error.middleware');

// ─── Get Showtimes for a Movie ────────────────────────────────────────────────

exports.getShowtimesByMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const { date } = req.query;

    const query = { movie: movieId, isActive: true };

    // Filter by date if provided (show showtimes for that day)
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.startTime = { $gte: startOfDay, $lte: endOfDay };
    } else {
      // Default: only future showtimes
      query.startTime = { $gte: new Date() };
    }

    const showtimes = await Showtime.find(query)
      .populate('movie', 'title duration posterUrl')
      .sort({ startTime: 1 });

    res.json({ success: true, showtimes });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Showtime with Seat Map ───────────────────────────────────────

exports.getShowtimeById = async (req, res, next) => {
  try {
    const showtime = await Showtime.findById(req.params.id).populate(
      'movie',
      'title duration posterUrl rating language'
    );

    if (!showtime || !showtime.isActive) {
      return next(new AppError('Showtime not found.', 404));
    }

    res.json({ success: true, showtime });
  } catch (error) {
    next(error);
  }
};

// ─── Create Showtime (Admin only) ─────────────────────────────────────────────

exports.createShowtime = async (req, res, next) => {
  try {
    const { movieId, theater, startTime, rows, seatsPerRow, standardPrice, premiumPrice, vipPrice } = req.body;

    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return next(new AppError('Movie not found.', 404));
    }

    // Calculate end time based on movie duration
    const start = new Date(startTime);
    const end = new Date(start.getTime() + movie.duration * 60 * 1000);

    // Generate seat layout
    const seats = [];
    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').slice(0, rows);

    rowLabels.forEach((row, rowIndex) => {
      for (let num = 1; num <= seatsPerRow; num++) {
        let type = 'standard';
        let price = standardPrice;

        // Last 2 rows are VIP, next 2 are premium
        if (rowIndex >= rows - 2) {
          type = 'vip';
          price = vipPrice;
        } else if (rowIndex >= rows - 4) {
          type = 'premium';
          price = premiumPrice;
        }

        seats.push({ row, number: num, type, price, isBooked: false });
      }
    });

    const showtime = await Showtime.create({
      movie: movieId,
      theater,
      startTime: start,
      endTime: end,
      seats,
      totalSeats: seats.length,
    });

    res.status(201).json({ success: true, showtime });
  } catch (error) {
    next(error);
  }
};

// ─── Update Showtime (Admin only) ─────────────────────────────────────────────

exports.updateShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!showtime) {
      return next(new AppError('Showtime not found.', 404));
    }
    res.json({ success: true, showtime });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Showtime (Admin only — soft delete) ───────────────────────────────

exports.deleteShowtime = async (req, res, next) => {
  try {
    const showtime = await Showtime.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!showtime) {
      return next(new AppError('Showtime not found.', 404));
    }
    res.json({ success: true, message: 'Showtime removed successfully.' });
  } catch (error) {
    next(error);
  }
};
