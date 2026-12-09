const mongoose = require('mongoose');

// Represents a single seat in a theater
const seatSchema = new mongoose.Schema({
  row: { type: String, required: true },       // e.g. "A", "B"
  number: { type: Number, required: true },    // e.g. 1, 2, 3
  type: {
    type: String,
    enum: ['standard', 'premium', 'vip'],
    default: 'standard',
  },
  price: { type: Number, required: true },
  isBooked: { type: Boolean, default: false },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
});

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie reference is required'],
    },
    theater: {
      name: { type: String, required: true },
      location: { type: String, required: true },
      screen: { type: String, required: true }, // e.g. "Screen 1"
    },
    startTime: {
      type: Date,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    seats: [seatSchema],
    totalSeats: {
      type: Number,
      required: true,
    },
    availableSeats: {
      type: Number,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Auto-calculate availableSeats before saving
showtimeSchema.pre('save', function (next) {
  this.availableSeats = this.seats.filter((s) => !s.isBooked).length;
  next();
});

// Index for querying showtimes by movie and date
showtimeSchema.index({ movie: 1, startTime: 1 });

module.exports = mongoose.model('Showtime', showtimeSchema);
