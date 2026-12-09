import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#020205] border-t border-white/[0.04] py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍿</span>
            <span className="text-sm font-black tracking-[0.2em] text-white uppercase">Ticket Booking</span>
          </div>
          <div className="flex gap-8 text-xs uppercase tracking-wider font-extrabold text-gray-500">
            <Link to="/movies" className="hover:text-primary-400 transition-colors">Movies</Link>
            <Link to="/my-bookings" className="hover:text-primary-400 transition-colors">My Bookings</Link>
            <span className="text-gray-700 select-none">|</span>
            <span className="text-gray-600 font-normal">Made for Entertainment</span>
          </div>
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-wider">
            &copy; {new Date().getFullYear()} Ticket Booking. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
