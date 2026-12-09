import { useBookingStore } from '../../store/bookingStore';

const SEAT_COLORS = {
  booked: 'bg-gray-700 cursor-not-allowed opacity-50',
  selected: 'bg-primary-500 text-white',
  standard: 'bg-dark-600 hover:bg-gray-600 text-gray-300 cursor-pointer',
  premium: 'bg-blue-900 hover:bg-blue-800 text-blue-200 cursor-pointer',
  vip: 'bg-yellow-900 hover:bg-yellow-800 text-yellow-200 cursor-pointer',
};

export default function SeatMap({ showtime }) {
  const { selectedSeats, toggleSeat } = useBookingStore();

  if (!showtime?.seats?.length) return null;

  // Group seats by row
  const rows = showtime.seats.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {});

  const isSelected = (seat) =>
    selectedSeats.some((s) => s.row === seat.row && s.number === seat.number);

  const getSeatClass = (seat) => {
    if (seat.isBooked) return SEAT_COLORS.booked;
    if (isSelected(seat)) return SEAT_COLORS.selected;
    return SEAT_COLORS[seat.type] || SEAT_COLORS.standard;
  };

  return (
    <div className="space-y-4">
      {/* Screen indicator */}
      <div className="text-center mb-6">
        <div className="w-3/4 mx-auto h-2 bg-gradient-to-b from-gray-400 to-transparent rounded-t-full" />
        <p className="text-xs text-gray-500 mt-1">SCREEN</p>
      </div>

      {/* Seat grid */}
      <div className="space-y-2 overflow-x-auto pb-4">
        {Object.entries(rows).map(([row, seats]) => (
          <div key={row} className="flex items-center gap-2 justify-center">
            {/* Row label */}
            <span className="text-xs text-gray-500 w-4 text-right shrink-0">{row}</span>

            {/* Seats */}
            <div className="flex gap-1.5">
              {seats.map((seat) => (
                <button
                  key={`${seat.row}${seat.number}`}
                  onClick={() => !seat.isBooked && toggleSeat(seat)}
                  disabled={seat.isBooked}
                  className={`seat-standard ${getSeatClass(seat)}`}
                  title={`${seat.row}${seat.number} - ${seat.type} - ₹${seat.price}`}
                  aria-label={`Seat ${seat.row}${seat.number}, ${seat.type}, ₹${seat.price}${seat.isBooked ? ', booked' : ''}`}
                >
                  {seat.number}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 pt-4 border-t border-gray-800 text-xs text-gray-400">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-dark-600 border border-gray-600" />
          <span>Standard</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-blue-900" />
          <span>Premium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-yellow-900" />
          <span>VIP</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-primary-500" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-gray-700 opacity-50" />
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
}
