import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { movieService } from '../services/movieService';
import { showtimeService } from '../services/showtimeService';
import { useBookingStore } from '../store/bookingStore';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function ShowtimesPage() {
  const { id: movieId } = useParams();
  const navigate = useNavigate();
  const { setSelectedShowtime } = useBookingStore();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [movieRes, showtimesRes] = await Promise.all([
          movieService.getById(movieId),
          showtimeService.getByMovie(movieId, { date: selectedDate }),
        ]);
        setMovie(movieRes.data.movie);
        setShowtimes(showtimesRes.data.showtimes);
      } catch (error) {
        console.error('Failed to fetch showtimes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [movieId, selectedDate]);

  const handleSelectShowtime = (showtime) => {
    setSelectedShowtime(showtime);
    navigate(`/showtimes/${showtime._id}/seats`);
  };

  // Generate next 7 days for date picker
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <Link to={`/movies/${movieId}`} className="text-gray-400 hover:text-white text-sm mb-4 inline-flex items-center gap-1">
        ← Back to movie
      </Link>

      {movie && (
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-16 rounded overflow-hidden bg-dark-700 shrink-0">
            {movie.posterUrl
              ? <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-xl">🎬</div>
            }
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{movie.title}</h1>
            <p className="text-gray-400 text-sm">{movie.duration} min • {movie.language}</p>
          </div>
        </div>
      )}

      {/* Date Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {dates.map((date) => {
          const dateStr = date.toISOString().split('T')[0];
          const isSelected = dateStr === selectedDate;
          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isSelected
                  ? 'bg-primary-500 text-white'
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
            >
              <div>{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
              <div className="font-bold">{date.getDate()}</div>
            </button>
          );
        })}
      </div>

      {/* Showtimes */}
      {loading ? (
        <LoadingSpinner size="lg" className="py-16" />
      ) : showtimes.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-4">🎭</p>
          <p>No showtimes available for this date.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {showtimes.map((showtime) => (
            <div key={showtime._id} className="card p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">
                    {showtime.theater.name} — {showtime.theater.screen}
                  </p>
                  <p className="text-sm text-gray-400">{showtime.theater.location}</p>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span className="text-white font-medium">
                      {new Date(showtime.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-gray-500">→</span>
                    <span className="text-gray-400">
                      {new Date(showtime.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-400">
                    <span className={showtime.availableSeats < 10 ? 'text-red-400' : 'text-green-400'}>
                      {showtime.availableSeats}
                    </span>
                    <span> / {showtime.totalSeats} seats</span>
                  </div>
                  <button
                    onClick={() => handleSelectShowtime(showtime)}
                    disabled={showtime.availableSeats === 0}
                    className="btn-primary text-sm py-2 px-5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {showtime.availableSeats === 0 ? 'Sold Out' : 'Select Seats'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
