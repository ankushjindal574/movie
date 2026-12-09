import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// ─── Payment Method Tabs ───────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'upi',  label: 'UPI',                 icon: '📱' },
  { id: 'netbanking', label: 'Net Banking',   icon: '🏦' },
];

// ─── Card Number Formatter ────────────────────────────────────────────────────
const formatCardNumber = (value) =>
  value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

// ─── Card Payment Form ────────────────────────────────────────────────────────
function CardForm({ onSubmit, processing }) {
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    const digits = card.number.replace(/\s/g, '');
    if (digits.length !== 16) errs.number = 'Enter a valid 16-digit card number';
    if (!card.name.trim()) errs.name = 'Cardholder name is required';
    const [mm, yy] = card.expiry.split('/');
    if (!mm || !yy || Number(mm) > 12 || Number(mm) < 1) errs.expiry = 'Enter a valid expiry (MM/YY)';
    if (card.cvv.length < 3) errs.cvv = 'Enter a valid CVV';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    // NOTE: Card details are NOT sent to the backend — UI only
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Card Number */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Card Number</label>
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            value={card.number}
            onChange={(e) => setCard((p) => ({ ...p, number: formatCardNumber(e.target.value) }))}
            className={`input-field pr-12 font-mono tracking-widest ${errors.number ? 'border-red-500' : ''}`}
            maxLength={19}
          />
          {/* Card type icon based on first digit */}
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xl">
            {card.number.startsWith('4') ? '💳' : card.number.startsWith('5') ? '💳' : '💳'}
          </span>
        </div>
        {errors.number && <p className="text-red-400 text-xs mt-1">{errors.number}</p>}
      </div>

      {/* Cardholder Name */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Cardholder Name</label>
        <input
          type="text"
          placeholder="Name as on card"
          value={card.name}
          onChange={(e) => setCard((p) => ({ ...p, name: e.target.value.toUpperCase() }))}
          className={`input-field uppercase tracking-wider ${errors.name ? 'border-red-500' : ''}`}
        />
        {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
      </div>

      {/* Expiry + CVV */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Expiry Date</label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => setCard((p) => ({ ...p, expiry: formatExpiry(e.target.value) }))}
            className={`input-field font-mono ${errors.expiry ? 'border-red-500' : ''}`}
            maxLength={5}
          />
          {errors.expiry && <p className="text-red-400 text-xs mt-1">{errors.expiry}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">CVV</label>
          <input
            type="password"
            inputMode="numeric"
            placeholder="•••"
            value={card.cvv}
            onChange={(e) => setCard((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
            className={`input-field font-mono ${errors.cvv ? 'border-red-500' : ''}`}
            maxLength={4}
          />
          {errors.cvv && <p className="text-red-400 text-xs mt-1">{errors.cvv}</p>}
        </div>
      </div>

      <PayButton processing={processing} />
    </form>
  );
}

// ─── UPI Form ─────────────────────────────────────────────────────────────────
function UpiForm({ onSubmit, processing }) {
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!upiId.includes('@') || upiId.length < 5) {
      setError('Enter a valid UPI ID (e.g. name@upi)');
      return;
    }
    setError('');
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">UPI ID</label>
        <input
          type="text"
          placeholder="yourname@upi"
          value={upiId}
          onChange={(e) => { setUpiId(e.target.value); setError(''); }}
          className={`input-field ${error ? 'border-red-500' : ''}`}
        />
        {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
        <p className="text-gray-500 text-xs mt-1">e.g. name@okaxis, name@ybl, name@paytm</p>
      </div>

      {/* Popular UPI apps */}
      <div className="mt-4">
        <p className="text-[11px] font-black uppercase tracking-wider text-gray-500 mb-3">Popular UPI Apps</p>
        <div className="flex gap-3">
          {[
            { name: 'GPay', logoUrl: 'https://download.logo.wine/logo/Google_Pay/Google_Pay-Logo.wine.png?v=5' },
            { name: 'PhonePe', logoUrl: 'https://download.logo.wine/logo/PhonePe/PhonePe-Logo.wine.png?v=5' },
            { name: 'Paytm', logoUrl: 'https://download.logo.wine/logo/Paytm/Paytm-Logo.wine.png?v=5' },
            { name: 'BHIM UPI', logoUrl: '/assets/upi-logo.png' },
          ].map((app) => (
            <button
              key={app.name}
              type="button"
              className="flex flex-col items-center justify-center gap-2.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-primary-500/30 rounded-2xl w-24 h-22 text-[10px] font-extrabold uppercase tracking-wider text-gray-400 hover:text-white transition-all duration-300 shadow-md active:scale-95 group"
            >
              {/* Premium White Card for Logo (real gateway style) */}
              <div className="bg-white px-2 py-1 rounded-xl w-16 h-8 flex items-center justify-center overflow-hidden shadow-md transition-transform duration-300 group-hover:scale-105">
                <img
                  src={app.logoUrl}
                  alt={`${app.name} Logo`}
                  className="max-w-full max-h-full object-contain filter drop-shadow-sm"
                  loading="lazy"
                />
              </div>
              <span className="text-[8px] font-black tracking-widest leading-none mt-0.5">{app.name}</span>
            </button>
          ))}
        </div>
      </div>

      <PayButton processing={processing} />
    </form>
  );
}

// ─── Net Banking Form ─────────────────────────────────────────────────────────
const BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
  'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda',
  'Canara Bank', 'Union Bank of India', 'IndusInd Bank',
];

function NetBankingForm({ onSubmit, processing }) {
  const [bank, setBank] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!bank) { setError('Please select your bank'); return; }
    setError('');
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Select Bank</label>
        <select
          value={bank}
          onChange={(e) => { setBank(e.target.value); setError(''); }}
          className={`input-field ${error ? 'border-red-500' : ''}`}
        >
          <option value="">-- Choose your bank --</option>
          {BANKS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
      </div>

      <PayButton processing={processing} />
    </form>
  );
}

// ─── Shared Pay Button ────────────────────────────────────────────────────────
function PayButton({ processing }) {
  return (
    <button
      type="submit"
      disabled={processing}
      className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2 mt-2"
    >
      {processing ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Processing Payment...
        </>
      ) : (
        <>🔒 Pay Now</>
      )}
    </button>
  );
}

// ─── Processing Overlay ───────────────────────────────────────────────────────
function ProcessingOverlay() {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-dark-800 border border-gray-700 rounded-2xl p-8 text-center max-w-sm mx-4">
        <div className="w-16 h-16 border-4 border-gray-700 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
        <h3 className="text-white font-semibold text-lg mb-1">Processing Payment</h3>
        <p className="text-gray-400 text-sm">Please wait, do not close this window...</p>
      </div>
    </div>
  );
}

// ─── Main Checkout Page ───────────────────────────────────────────────────────
export default function CheckoutPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMethod, setActiveMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await bookingService.getById(bookingId);
        setBooking(res.data.booking);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load booking.');
        navigate('/my-bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  // Called by any payment form on submit
  const handlePaymentSubmit = async () => {
    setProcessing(true);
    try {
      const res = await paymentService.processPayment(bookingId);
      if (res.data.success) {
        toast.success('Payment successful! Booking confirmed.');
        navigate(`/booking-confirmation/${bookingId}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-32" />;

  return (
    <>
      {/* Full-screen processing overlay */}
      {processing && <ProcessingOverlay />}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Left: Payment Form ── */}
          <div className="flex-1 space-y-4">

            {/* Payment Method Tabs */}
            <div className="card p-1 flex gap-1">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setActiveMethod(method.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                    activeMethod === method.id
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-dark-700'
                  }`}
                >
                  <span>{method.icon}</span>
                  <span className="hidden sm:inline">{method.label}</span>
                </button>
              ))}
            </div>

            {/* Active Payment Form */}
            <div className="card p-5">
              {activeMethod === 'card' && (
                <CardForm onSubmit={handlePaymentSubmit} processing={processing} />
              )}
              {activeMethod === 'upi' && (
                <UpiForm onSubmit={handlePaymentSubmit} processing={processing} />
              )}
              {activeMethod === 'netbanking' && (
                <NetBankingForm onSubmit={handlePaymentSubmit} processing={processing} />
              )}
            </div>

            {/* Security badges */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1">🔒 256-bit SSL Encrypted</span>
              <span className="flex items-center gap-1">✅ Secure Checkout</span>
              <span className="flex items-center gap-1">🛡️ PCI DSS Compliant</span>
            </div>
          </div>

          {/* ── Right: Order Summary ── */}
          {booking && (
            <div className="lg:w-80 space-y-4">
              <div className="card p-5">
                <h2 className="font-semibold text-white mb-4 text-lg">Order Summary</h2>

                {/* Movie poster + title */}
                <div className="flex gap-3 mb-4 pb-4 border-b border-gray-800">
                  <div className="w-14 h-20 rounded-lg overflow-hidden bg-dark-700 shrink-0">
                    {booking.movie?.posterUrl ? (
                      <img
                        src={booking.movie.posterUrl}
                        alt={booking.movie.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{booking.movie?.title}</p>
                    {booking.showtime?.startTime && (
                      <p className="text-gray-400 text-xs mt-1">
                        {new Date(booking.showtime.startTime).toLocaleDateString('en-IN', {
                          weekday: 'short', month: 'short', day: 'numeric',
                        })}
                      </p>
                    )}
                    {booking.showtime?.startTime && (
                      <p className="text-gray-400 text-xs">
                        {new Date(booking.showtime.startTime).toLocaleTimeString('en-IN', {
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    )}
                    {booking.showtime?.theater && (
                      <p className="text-gray-500 text-xs mt-1">
                        {booking.showtime.theater.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Seat breakdown */}
                <div className="space-y-2 mb-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Seats</p>
                  {booking.seats?.map((s) => (
                    <div key={`${s.row}${s.number}`} className="flex justify-between text-sm">
                      <span className="text-gray-300">
                        Seat {s.row}{s.number}
                        <span className="text-gray-500 ml-1 capitalize text-xs">({s.type})</span>
                      </span>
                      <span className="text-white">₹{s.price}</span>
                    </div>
                  ))}
                </div>

                {/* Convenience fee */}
                <div className="border-t border-gray-800 pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="text-white">₹{booking.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Convenience Fee</span>
                    <span className="text-green-400">FREE</span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t border-gray-800 pt-2 mt-1">
                    <span className="text-white">Total</span>
                    <span className="text-primary-500 text-lg">₹{booking.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Booking reference */}
              <div className="card p-4 text-center">
                <p className="text-xs text-gray-500 mb-1">Booking Reference</p>
                <p className="text-white font-mono font-semibold">{booking.bookingReference}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
