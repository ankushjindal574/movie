import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { movieService } from '../services/movieService';
import { useSearchStore } from '../store/searchStore';
import MovieCard from '../components/ui/MovieCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('movies');
  const { searchQuery, setSearchQuery } = useSearchStore();

  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await movieService.getAll({ limit: 12 });
        setMovies(res.data.movies);
      } catch (error) {
        console.error('Failed to fetch movies:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  // Slide Auto-play timer
  useEffect(() => {
    if (movies.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % Math.min(movies.length, 5));
    }, 6000);
    return () => clearInterval(timer);
  }, [movies]);

  // Filter movies based on search query
  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    movie.genre.some((g) => g.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const nextSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % Math.min(movies.length, 5));
  };

  const prevSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + Math.min(movies.length, 5)) % Math.min(movies.length, 5));
  };

  const featuredMovies = movies.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#020205] text-white pt-28 pb-16 relative overflow-hidden">
      {/* Decorative Neon Mesh Orbs */}
      <div className="spot-purple w-[600px] h-[600px] top-[-10%] left-[-10%]" />
      <div className="spot-indigo w-[500px] h-[500px] top-[30%] right-[-10%]" />
      <div className="spot-purple w-[400px] h-[400px] bottom-[-5%] left-[20%]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 animate-fade-in">
        
        {/* ================= DISTRICT-STYLE WIDESCREEN HERO CAROUSEL ================= */}
        {!searchQuery && featuredMovies.length > 0 && (
          <header className="mb-14 relative group">
            <div className="relative h-[480px] md:h-[420px] w-full rounded-[32px] overflow-hidden border border-white/[0.06] bg-black/40 backdrop-blur-md shadow-2xl">
              
              {/* Slides Container */}
              {featuredMovies.map((movie, idx) => (
                <div
                  key={movie._id}
                  className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out ${
                    idx === currentSlide ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-95 pointer-events-none'
                  }`}
                >
                  {/* Blurred Backdrop Glow */}
                  <div className="absolute inset-0 z-0">
                    <img
                      src={movie.posterUrl}
                      alt=""
                      className="w-full h-full object-cover blur-[80px] opacity-[0.16] scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#020205] via-[#020205]/95 to-transparent z-0" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020205] via-transparent to-transparent z-0" />
                  </div>

                  {/* Slide Content Grid */}
                  <div className="h-full w-full max-w-7xl mx-auto px-8 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
                    
                    {/* Left Info Column */}
                    <div className="md:col-span-8 flex flex-col items-start text-left">
                      <span className="inline-flex items-center gap-1.5 text-[8px] uppercase tracking-[0.25em] font-black text-primary-400 bg-primary-500/10 px-3.5 py-1.5 rounded-md border border-primary-500/15 mb-5 select-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-ping"></span>
                        Trending Blockbuster
                      </span>
                      
                      {/* Movie Title */}
                      <h2 className="text-3xl md:text-5xl font-black text-white leading-tight tracking-tight mb-3 line-clamp-2 select-text">
                        {movie.title}
                      </h2>
                      
                      {/* Rating & Genre Tags */}
                      <p className="text-[11px] font-black text-primary-300 uppercase tracking-[0.15em] mb-4">
                        {movie.rating} <span className="text-gray-600">•</span> {movie.genre?.join(', ')} <span className="text-gray-600">•</span> {movie.duration} min
                      </p>
                      
                      {/* Description */}
                      <p className="text-gray-400 text-xs md:text-sm font-medium leading-relaxed max-w-xl mb-6 line-clamp-3 select-text">
                        {movie.description || "Grab your tickets now to experience this incredible cinematic release featuring interactive seat map coordinates, gourmet cinema lounges, and Dolby Atmos audio output."}
                      </p>
                      
                      {/* Book now Action Button */}
                      <Link
                        to={`/movies/${movie._id}`}
                        className="inline-flex items-center justify-center bg-white text-black hover:bg-primary-600 hover:text-white font-extrabold text-[10px] uppercase tracking-widest px-8 py-3 rounded-full hover:shadow-[0_0_25px_rgba(139,92,246,0.35)] transition-all duration-300 active:scale-95 cursor-pointer"
                      >
                        Book now
                      </Link>
                    </div>

                    {/* Right Poster Column */}
                    <div className="hidden md:col-span-4 md:flex justify-end pr-4">
                      <div className="relative w-56 h-80 rounded-[24px] overflow-hidden border border-white/10 shadow-[0_15px_40px_rgba(0,0,0,0.6),0_0_30px_rgba(139,92,246,0.15)] group-hover:scale-[1.02] transition-transform duration-500">
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                  </div>
                </div>
              ))}

              {/* Slider Arrow Controls */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06060c]/60 border border-white/5 hover:border-white/10 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 hover:bg-[#06060c]/90 transition-all duration-300 z-20 active:scale-90"
                aria-label="Previous Slide"
              >
                〈
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06060c]/60 border border-white/5 hover:border-white/10 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 hover:bg-[#06060c]/90 transition-all duration-300 z-20 active:scale-90"
                aria-label="Next Slide"
              >
                〉
              </button>

              {/* Slider Dots Indicator */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
                {featuredMovies.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                      currentSlide === idx ? 'bg-primary-400 w-4' : 'bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

            </div>
          </header>
        )}

        {/* ================= SEARCH RESULTS HEADER ================= */}
        {searchQuery && (
          <header className="mb-10 mt-4">
            <span className="text-[9px] uppercase tracking-[0.25em] font-black text-primary-400 bg-primary-500/10 px-3.5 py-1.5 rounded-md border border-primary-500/15">
              Filtered Search
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white mt-4 tracking-tight leading-none">
              RESULTS FOR <span className="text-primary-400">"{searchQuery.toUpperCase()}"</span>
            </h1>
            <p className="text-xs text-gray-500 mt-2">Showing matches from currently playing theater blockbusters.</p>
          </header>
        )}

        {/* ================= CATEGORY TABS (District Style) ================= */}
        <section className="mb-12 overflow-x-auto scrollbar-none flex gap-3 pb-2">
          {[
            { id: 'movies', label: '🍿 Movies', count: movies.length },
            { id: 'concerts', label: '🎸 Live Concerts', count: 0 },
            { id: 'comedy', label: '🎭 Standup Comedy', count: 0 },
            { id: 'sports', label: '🏟️ Live Sports', count: 0 },
            { id: 'lounges', label: '🍹 VIP Lounges', count: 'Active' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`pill-category ${activeCategory === cat.id ? 'pill-category-active' : ''}`}
            >
              <span>{cat.label}</span>
              {cat.count !== 0 && (
                <span className={`text-[9px] px-2 py-0.5 rounded-full ${activeCategory === cat.id ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400'}`}>
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </section>

        {/* ================= CONDITIONAL SECTIONS ================= */}
        {activeCategory !== 'movies' ? (
          <div className="glass-panel text-center py-20">
            <span className="text-5xl mb-4 inline-block">🚀</span>
            <h3 className="text-2xl font-bold text-white mb-2">Coming Soon on Ticket Booking!</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
              We are expanding to bring live comedy shows, music festivals, and sports events right to your screen!
            </p>
            <button onClick={() => setActiveCategory('movies')} className="btn-primary">
              Back to Movies
            </button>
          </div>
        ) : (
          <>
            {/* ================= MOVIES DOCK GRID (District Inspired Grid) ================= */}
            <section className="mb-20">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                    Now Playing in Theaters
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-500 animate-pulse"></span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">Book premium seats with interactive screens.</p>
                </div>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-primary-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Clear Search
                  </button>
                )}
              </div>

              {loading ? (
                <LoadingSpinner size="lg" className="py-20" />
              ) : filteredMovies.length === 0 ? (
                <div className="text-center py-20 text-gray-500 glass-panel">
                  <p className="text-5xl mb-4">🎟️</p>
                  <p className="text-base">No movies found matching "{searchQuery}". Try another search!</p>
                </div>
              ) : (
                /* Premium Dynamic Responsive Grid */
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 sm:gap-8">
                  {filteredMovies.map((movie) => (
                    <div key={movie._id} className="w-full">
                      <MovieCard movie={movie} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ================= SPOTLIGHT PROMOTIONS ================= */}
            <section className="mb-20">
              <div className="mb-8">
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Exclusive Perks & Offers</h2>
                <p className="text-xs text-gray-500 mt-1">Special entertainment privileges curated just for you.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Promo Card 1 */}
                <div className="relative overflow-hidden rounded-[28px] border border-white/[0.04] p-8 bg-gradient-to-br from-purple-900/30 to-black/80 hover:border-purple-500/40 hover:shadow-[0_0_25px_rgba(168,85,247,0.15)] transition-all duration-500 group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all duration-500" />
                  <span className="text-3xl mb-4 block">🍹</span>
                  <h3 className="text-lg font-bold text-white mb-2">CineGold Lounge</h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-light mb-6">
                    Book any VIP seats and get access to the luxury lounge. Complimentary soft beverages and snack platters served directly to your seats.
                  </p>
                  <Link to="/movies" className="text-xs font-extrabold tracking-wider uppercase text-primary-400 group-hover:text-primary-300 transition-colors">
                    Explore lounges →
                  </Link>
                </div>

                {/* Promo Card 2 */}
                <div className="relative overflow-hidden rounded-[28px] border border-white/[0.04] p-8 bg-gradient-to-br from-indigo-900/30 to-black/80 hover:border-indigo-500/40 hover:shadow-[0_0_25px_rgba(99,102,241,0.15)] transition-all duration-500 group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500" />
                  <span className="text-3xl mb-4 block">🎬</span>
                  <h3 className="text-lg font-bold text-white mb-2">Midnight Special</h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-light mb-6">
                    Experience spectacular night shows under laser projections and Dolby Atmos audio systems. 20% flat discount on tickets after 11:00 PM.
                  </p>
                  <Link to="/movies" className="text-xs font-extrabold tracking-wider uppercase text-primary-400 group-hover:text-primary-300 transition-colors">
                    Book Night Shows →
                  </Link>
                </div>

                {/* Promo Card 3 */}
                <div className="relative overflow-hidden rounded-[28px] border border-white/[0.04] p-8 bg-gradient-to-br from-pink-900/20 to-black/80 hover:border-pink-500/40 hover:shadow-[0_0_25px_rgba(236,72,153,0.15)] transition-all duration-500 group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl group-hover:bg-pink-500/20 transition-all duration-500" />
                  <span className="text-3xl mb-4 block">💳</span>
                  <h3 className="text-lg font-bold text-white mb-2">Bank Partner Offers</h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-light mb-6">
                    Pay using CineCard or credit cards from partner banks and avail a flat "Buy 1 Get 1 Free" ticket offer, instantly validated on checkout.
                  </p>
                  <Link to="/movies" className="text-xs font-extrabold tracking-wider uppercase text-primary-400 group-hover:text-primary-300 transition-colors">
                    Check Eligibility →
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
