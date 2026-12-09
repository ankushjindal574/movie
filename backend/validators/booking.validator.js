const Joi = require('joi');

const createBookingSchema = Joi.object({
  showtimeId: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Invalid showtime ID',
    'string.length': 'Invalid showtime ID',
    'any.required': 'Showtime ID is required',
  }),
  seats: Joi.array()
    .items(
      Joi.object({
        row: Joi.string().uppercase().length(1).required(),
        number: Joi.number().integer().min(1).required(),
      })
    )
    .min(1)
    .max(10)
    .required()
    .messages({
      'array.min': 'Please select at least one seat',
      'array.max': 'You can book a maximum of 10 seats at once',
      'any.required': 'Seats are required',
    }),
});

module.exports = { createBookingSchema };
