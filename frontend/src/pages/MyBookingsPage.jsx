import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const STATUS_COLORS = {
  confirmed: 'bg-green-500/20 text-green-400',
  pending: 'bg-yellow-500/20 text-yellow-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await bookingService.getMyBookings();
      setBookings(res.data.bookings);
    } catch (error) {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingService.cancel(bookingId);
      toast.success('Booking cancelled.');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking.');
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-32" />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🎟️</p>
          <p className="mb-4">You haven't booked any tickets yet.</p>
          <Link to="/movies" className="btn-primary">Browse Movies</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="card p-5">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Movie Poster */}
                <div className="w-16 h-20 rounded overflow-hidden bg-dark-700 shrink-0">
                  {booking.movie?.posterUrl
                    ? <img src={booking.movie.posterUrl} alt={booking.movie.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                  }
                </div>

                {/* Details */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-semibold text-white">{booking.movie?.title}</h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${STATUS_COLORS[booking.bookingStatus] || ''}`}>
                      {booking.bookingStatus}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 font-mono mt-1">{booking.bookingReference}</p>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 text-sm">
                    {booking.showtime?.startTime && (
                      <div>
                        <span className="text-gray-500">Date: </span>
                        <span className="text-gray-300">
                          {new Date(booking.showtime.startTime).toLocaleDateString('en-US', {
                            weekday: 'short', month: 'short', day: 'numeric',
                          })}
                        </span>
                      </div>
                    )}
                    {booking.showtime?.startTime && (
                      <div>
                        <span className="text-gray-500">Time: </span>
                        <span className="text-gray-300">
                          {new Date(booking.showtime.startTime).toLocaleTimeString('en-US', {
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-gray-500">Seats: </span>
                      <span className="text-gray-300">
                        {booking.seats?.map((s) => `${s.row}${s.number}`).join(', ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Total: </span>
                      <span className="text-white font-medium">₹{booking.totalAmount}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex sm:flex-col gap-2 sm:items-end justify-end">
                  <Link to={`/booking-confirmation/${booking._id}`} className="btn-secondary text-xs py-1.5 px-3">
                    View
                  </Link>
                  {booking.bookingStatus !== 'cancelled' && (
                    <button
                      onClick={() => handleCancel(booking._id)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors py-1.5 px-3 border border-red-900 rounded-lg hover:bg-red-900/20"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
