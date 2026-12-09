import { create } from 'zustand';

/**
 * Temporary in-memory store for the booking flow.
 * Holds selected showtime and seats during the booking process.
 */
export const useBookingStore = create((set) => ({
  selectedShowtime: null,
  selectedSeats: [],
  currentBooking: null,

  setSelectedShowtime: (showtime) => set({ selectedShowtime: showtime, selectedSeats: [] }),

  toggleSeat: (seat) =>
    set((state) => {
      const exists = state.selectedSeats.find(
        (s) => s.row === seat.row && s.number === seat.number
      );
      if (exists) {
        return { selectedSeats: state.selectedSeats.filter((s) => !(s.row === seat.row && s.number === seat.number)) };
      }
      // Max 10 seats per booking
      if (state.selectedSeats.length >= 10) return state;
      return { selectedSeats: [...state.selectedSeats, seat] };
    }),

  setCurrentBooking: (booking) => set({ currentBooking: booking }),

  clearBooking: () => set({ selectedShowtime: null, selectedSeats: [], currentBooking: null }),
}));
