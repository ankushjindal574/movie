import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingService } from '../services/bookingService';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await bookingService.getById(bookingId);
        setBooking(res.data.booking);
      } catch (error) {
        console.error('Failed to fetch booking:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  if (loading) return <LoadingSpinner size="lg" className="py-32" />;

  if (!booking) return (
    <div className="text-center py-32 text-gray-500">
      <p>Booking not found.</p>
      <Link to="/my-bookings" className="btn-primary mt-4 inline-block">My Bookings</Link>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
      {/* Success Icon */}
      <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h1>
      <p className="text-gray-400 mb-8">Your tickets are booked. Enjoy the show!</p>

      {/* Ticket Card */}
      <div className="card p-6 text-left space-y-4 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">Booking Reference</p>
            <p className="text-lg font-bold text-primary-500 font-mono">{booking.bookingReference}</p>
          </div>
          <span className="bg-green-500/20 text-green-400 text-xs font-semibold px-3 py-1 rounded-full">
            Confirmed
          </span>
        </div>

        <div className="border-t border-gray-800 pt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Movie</span>
            <span className="text-white font-medium">{booking.movie?.title}</span>
          </div>
          {booking.showtime?.startTime && (
            <div className="flex justify-between">
              <span className="text-gray-400">Date & Time</span>
              <span className="text-white">
                {new Date(booking.showtime.startTime).toLocaleString('en-US', {
                  weekday: 'short', month: 'short', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </span>
            </div>
          )}
          {booking.showtime?.theater && (
            <div className="flex justify-between">
              <span className="text-gray-400">Theater</span>
              <span className="text-white text-right">
                {booking.showtime.theater.name}<br />
                <span className="text-gray-400 text-xs">{booking.showtime.theater.screen}</span>
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-400">Seats</span>
            <span className="text-white">
              {booking.seats?.map((s) => `${s.row}${s.number}`).join(', ')}
            </span>
          </div>
          <div className="flex justify-between font-semibold text-base border-t border-gray-800 pt-3">
            <span className="text-gray-300">Total Paid</span>
            <span className="text-white">₹{booking.totalAmount}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        <Link to="/my-bookings" className="btn-secondary">View All Bookings</Link>
        <Link to="/movies" className="btn-primary">Book More</Link>
      </div>
    </div>
  );
}
