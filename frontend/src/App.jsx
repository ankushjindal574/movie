import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import MoviesPage from './pages/MoviesPage';
import MovieDetailPage from './pages/MovieDetailPage';
import ShowtimesPage from './pages/ShowtimesPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import CheckoutPage from './pages/CheckoutPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import MyBookingsPage from './pages/MyBookingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

// Route guards
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

// Premium Coming Soon view for Zomato District tabs
const ComingSoon = ({ title, icon }) => (
  <div className="min-h-screen bg-[#020205] text-white flex flex-col items-center justify-center pt-28 px-4 text-center relative overflow-hidden">
    <div className="absolute w-[500px] h-[500px] top-[20%] left-[-10%] rounded-full bg-radial-gradient from-primary-500/10 to-transparent blur-[80px] pointer-events-none" />
    <div className="relative z-10 bg-[#0b0a14]/40 border border-white/[0.04] backdrop-blur-xl rounded-[32px] p-10 max-w-md w-full shadow-2xl hover:border-primary-500/30 transition-all duration-500 select-none">
      <span className="text-6xl mb-6 block animate-pulse">{icon}</span>
      <h2 className="text-2xl font-black mb-3 bg-gradient-to-r from-white via-gray-200 to-primary-400 bg-clip-text text-transparent uppercase tracking-tight">
        {title} Coming Soon
      </h2>
      <p className="text-gray-400 text-xs leading-relaxed max-w-xs mx-auto mb-8 font-medium">
        We are currently partnering with premier local venues, gourmet restaurants, and sports leagues in your selected city to bring ticketing online. Stay tuned!
      </p>
      <Link to="/" className="btn-primary inline-block text-xs uppercase tracking-widest font-black py-3 px-8 rounded-full">
        Back to Movies
      </Link>
    </div>
  </div>
);

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
          <Route path="/movies/:id/showtimes" element={<ShowtimesPage />} />
          
          {/* District Placeholder routes */}
          <Route path="/dining-soon" element={<ComingSoon title="Gourmet Dining" icon="🍹" />} />
          <Route path="/events-soon" element={<ComingSoon title="Live Concerts & Comedy" icon="🎭" />} />
          <Route path="/ipl-soon" element={<ComingSoon title="IPL Stadium Tickets" icon="🏟️" />} />

          {/* Auth routes (guests only) */}
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          {/* Protected routes */}
          <Route path="/showtimes/:showtimeId/seats" element={<PrivateRoute><SeatSelectionPage /></PrivateRoute>} />
          <Route path="/checkout/:bookingId" element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
          <Route path="/booking-confirmation/:bookingId" element={<PrivateRoute><BookingConfirmationPage /></PrivateRoute>} />
          <Route path="/my-bookings" element={<PrivateRoute><MyBookingsPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
