import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useSearchStore } from '../../store/searchStore';

const CITIES = [
  { name: 'Gurugram', state: 'Haryana' },
  { name: 'Delhi NCR', state: 'Delhi' },
  { name: 'Mumbai', state: 'Maharashtra' },
  { name: 'Bengaluru', state: 'Karnataka' },
  { name: 'Pune', state: 'Maharashtra' }
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { searchQuery, setSearchQuery } = useSearchStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Theme state & effect
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  // Location Selector states
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCityDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-[11px] font-extrabold uppercase tracking-[0.12em] transition-all duration-300 px-4 py-2.5 rounded-full ${
      isActive
        ? 'text-primary-300 bg-primary-500/10 border border-primary-500/20 shadow-[0_0_15px_rgba(139,92,246,0.12)]'
        : 'text-gray-400 hover:text-white hover:bg-white/[0.03]'
    }`;

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-[#06060c]/80 border-b border-white/[0.05] backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Location Dropdown (Left Column) */}
          <div className="flex items-center gap-6">
            {/* Simple Clean Logo */}
            <Link to="/" className="flex items-center gap-2 group select-none">
              <span className="text-base font-black text-white tracking-[0.18em] uppercase group-hover:text-primary-400 transition-colors">
                TICKET BOOKING
              </span>
            </Link>

            {/* Interactive Location Dropdown Selector */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 hover:border-white/10 transition-all text-left select-none"
              >
                {/* Purple Map Pin */}
                <span className="text-primary-400 text-sm">📍</span>
                <div className="flex flex-col pr-1">
                  <span className="text-[11px] font-black text-white leading-tight flex items-center gap-1">
                    {selectedCity.name}
                    <span className="text-[8px] text-gray-500 font-normal">▼</span>
                  </span>
                  <span className="text-[8px] text-gray-400 font-medium">{selectedCity.state}</span>
                </div>
              </button>

              {cityDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#0d0c15]/95 border border-white/10 rounded-2xl p-2 shadow-2xl z-50 animate-fade-in backdrop-blur-xl">
                  <span className="block px-3 py-1.5 text-[8px] uppercase tracking-wider font-extrabold text-gray-500 border-b border-white/5 mb-1.5">
                    Select Cinema City
                  </span>
                  {CITIES.map((city) => (
                    <button
                      key={city.name}
                      onClick={() => {
                        setSelectedCity(city);
                        setCityDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-between ${
                        selectedCity.name === city.name
                          ? 'bg-primary-600/20 text-primary-400 border border-primary-500/10'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span>{city.name}</span>
                        <span className="text-[8px] text-gray-500 font-normal">{city.state}</span>
                      </div>
                      {selectedCity.name === city.name && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop Nav Links (Center Column) */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={navLinkClass} end>For you</NavLink>
            <NavLink to="/dining-soon" className={navLinkClass}>Dining</NavLink>
            <NavLink to="/movies" className={navLinkClass}>Movies</NavLink>
            <NavLink to="/events-soon" className={navLinkClass}>Events</NavLink>
            <NavLink to="/ipl-soon" className={navLinkClass}>IPL</NavLink>
            {isAuthenticated && (
              <NavLink to="/my-bookings" className={navLinkClass}>My Bookings</NavLink>
            )}
          </div>

          {/* Right Side Search & Profile controls (Right Column) */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Search Input Bar (District Right-aligned Style) */}
            <div className="flex items-center bg-white/[0.04] border border-white/5 rounded-full px-3.5 py-2.5 focus-within:border-primary-500/40 focus-within:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all duration-300 w-48 xl:w-56">
              <span className="text-xs mr-2 text-primary-400 select-none">🔍</span>
              <input
                type="text"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-[10px] uppercase tracking-wider font-extrabold focus:outline-none w-full text-white placeholder-gray-500"
              />
            </div>

            {/* Glowing Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-10 h-10 rounded-full bg-white/[0.03] border border-white/5 hover:bg-white/[0.08] hover:border-primary-500/30 flex items-center justify-center text-sm transition-all duration-300 active:scale-90 select-none"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            {/* Profile / Auth Controls */}
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 group p-1 pr-3 rounded-full bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-600 to-purple-400 flex items-center justify-center text-white font-black text-xs shadow-lg group-hover:scale-105 transition-transform duration-300">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-bold text-[10px] tracking-wider text-gray-300 group-hover:text-white uppercase">
                    {user?.name?.split(' ')[0]}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-wider py-2.5 px-4 rounded-full border border-white/10 transition-colors active:scale-95"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-gray-300 hover:text-white font-bold text-[10px] uppercase tracking-wider py-2.5 px-4 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-500 text-white font-bold text-[10px] uppercase tracking-wider py-2.5 px-5 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.15)] hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all duration-300 active:scale-95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <button
            className="md:hidden text-gray-300 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="md:hidden py-4 border-t border-white/[0.05] bg-[#06060c] flex flex-col gap-2 px-4 shadow-xl animate-fade-in">
          {/* Mobile Search */}
          <div className="flex items-center bg-white/[0.04] border border-white/5 rounded-full px-3 py-2 mb-2">
            <span className="text-xs mr-2 text-primary-400">🔍</span>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-[10px] uppercase tracking-wider font-extrabold focus:outline-none w-full text-white placeholder-gray-500"
            />
          </div>

          {/* Mobile Theme Toggle Tab */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wider text-gray-300 hover:text-white transition-colors mb-2"
          >
            <span>Theme Mode</span>
            <span className="text-primary-300">{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</span>
          </button>

          <NavLink to="/" className={navLinkClass} end onClick={() => setMenuOpen(false)}>For you</NavLink>
          <NavLink to="/dining-soon" className={navLinkClass} onClick={() => setMenuOpen(false)}>Dining</NavLink>
          <NavLink to="/movies" className={navLinkClass} onClick={() => setMenuOpen(false)}>Movies</NavLink>
          <NavLink to="/events-soon" className={navLinkClass} onClick={() => setMenuOpen(false)}>Events</NavLink>
          
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMenuOpen(false)}>My Bookings</NavLink>
          )}

          <div className="border-t border-white/5 pt-3 mt-2">
            {isAuthenticated ? (
              <div className="flex items-center justify-between px-2">
                <Link to="/profile" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-xs">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs text-white font-semibold">{user?.name}</span>
                </Link>
                <button onClick={handleLogout} className="text-xs text-primary-400 font-extrabold uppercase">Logout</button>
              </div>
            ) : (
              <div className="flex gap-2 justify-end">
                <Link to="/login" className="text-gray-300 font-bold text-[10px] uppercase tracking-wider py-2 px-4" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="bg-primary-600 text-white font-bold text-[10px] uppercase tracking-wider py-2 px-5 rounded-full" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
