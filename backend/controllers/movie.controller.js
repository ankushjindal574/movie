const Movie = require('../models/Movie.model');
const { AppError } = require('../middleware/error.middleware');

// ─── Get All Movies (with search, filter, pagination) ─────────────────────────

exports.getAllMovies = async (req, res, next) => {
  try {
    const { search, genre, language, page = 1, limit = 10 } = req.query;

    const query = { isActive: true };

    // Text search on title
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by genre
    if (genre) {
      query.genre = { $in: [genre] };
    }

    // Filter by language
    if (language) {
      query.language = language;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [movies, total] = await Promise.all([
      Movie.find(query).skip(skip).limit(Number(limit)).sort({ releaseDate: -1 }),
      Movie.countDocuments(query),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      movies,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Movie ─────────────────────────────────────────────────────────

exports.getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie || !movie.isActive) {
      return next(new AppError('Movie not found.', 404));
    }
    res.json({ success: true, movie });
  } catch (error) {
    next(error);
  }
};

// ─── Create Movie (Admin only) ────────────────────────────────────────────────

exports.createMovie = async (req, res, next) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json({ success: true, movie });
  } catch (error) {
    next(error);
  }
};

// ─── Update Movie (Admin only) ────────────────────────────────────────────────

exports.updateMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!movie) {
      return next(new AppError('Movie not found.', 404));
    }
    res.json({ success: true, movie });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Movie (Admin only — soft delete) ──────────────────────────────────

exports.deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!movie) {
      return next(new AppError('Movie not found.', 404));
    }
    res.json({ success: true, message: 'Movie removed successfully.' });
  } catch (error) {
    next(error);
  }
};
