import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { showtimeService } from '../services/showtimeService';
import { bookingService } from '../services/bookingService';
import { useBookingStore } from '../store/bookingStore';
import SeatMap from '../components/ui/SeatMap';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function SeatSelectionPage() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const { selectedSeats, setSelectedShowtime, setCurrentBooking, clearBooking } = useBookingStore();

  const [showtime, setShowtime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchShowtime = async () => {
      try {
        const res = await showtimeService.getById(showtimeId);
        setShowtime(res.data.showtime);
        setSelectedShowtime(res.data.showtime);
      } catch (error) {
        toast.error('Failed to load showtime.');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchShowtime();
    return () => clearBooking();
  }, [showtimeId]);

  const totalPrice = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleProceedToCheckout = async () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat.');
      return;
    }

    setBooking(true);
    try {
      const res = await bookingService.create({
        showtimeId,
        seats: selectedSeats.map((s) => ({ row: s.row, number: s.number })),
      });
      setCurrentBooking(res.data.booking);
      navigate(`/checkout/${res.data.booking._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reserve seats. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-32" />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      {showtime && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">{showtime.movie?.title}</h1>
          <p className="text-gray-400 text-sm mt-1">
            {showtime.theater.name} • {showtime.theater.screen} •{' '}
            {new Date(showtime.startTime).toLocaleString('en-US', {
              weekday: 'short', month: 'short', day: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Seat Map */}
        <div className="flex-1 card p-6">
          <SeatMap showtime={showtime} />
        </div>

        {/* Booking Summary */}
        <div className="lg:w-72 space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-white mb-3">Selected Seats</h3>
            {selectedSeats.length === 0 ? (
              <p className="text-gray-500 text-sm">No seats selected yet.</p>
            ) : (
              <div className="space-y-2">
                {selectedSeats.map((seat) => (
                  <div key={`${seat.row}${seat.number}`} className="flex justify-between text-sm">
                    <span className="text-gray-300">
                      {seat.row}{seat.number}
                      <span className="text-gray-500 ml-1 capitalize">({seat.type})</span>
                    </span>
                    <span className="text-white font-medium">₹{seat.price}</span>
                  </div>
                ))}
                <div className="border-t border-gray-700 pt-2 mt-2 flex justify-between font-semibold">
                  <span className="text-gray-300">Total</span>
                  <span className="text-white">₹{totalPrice}</span>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleProceedToCheckout}
            disabled={selectedSeats.length === 0 || booking}
            className="btn-primary w-full py-3 text-base"
          >
            {booking ? 'Reserving...' : `Proceed to Pay — ₹${totalPrice}`}
          </button>

          <p className="text-xs text-gray-500 text-center">
            Seats are reserved for 10 minutes after clicking proceed.
          </p>
        </div>
      </div>
    </div>
  );
}
