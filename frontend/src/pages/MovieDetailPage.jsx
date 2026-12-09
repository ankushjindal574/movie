import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { movieService } from '../services/movieService';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ACTOR_IMAGES = {
  'leonardo dicaprio': 'https://image.tmdb.org/t/p/w185/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg',
  'joseph gordon-levitt': 'https://image.tmdb.org/t/p/w185/z2FA8js799xqtfiFjBTicFYdfk.jpg',
  'elliot page': 'https://image.tmdb.org/t/p/w185/nXO8DE4biVXY4UDYP0NdIY1zvXS.jpg',
  'christian bale': 'https://image.tmdb.org/t/p/w185/7Pxez9J8fuPd2Mn9kex13YALrCQ.jpg',
  'heath ledger': 'https://image.tmdb.org/t/p/w185/p2z2bURSg7nuMsN9P2s61e2RvNz.jpg',
  'aaron eckhart': 'https://image.tmdb.org/t/p/w185/u5JjnRMr9zKEVvOP7k3F6gdcwT6.jpg',
  'matthew mcconaughey': 'https://image.tmdb.org/t/p/w185/lCySuYjhXix3FzQdS4oceDDrXKI.jpg',
  'anne hathaway': 'https://image.tmdb.org/t/p/w185/s6tflSD20MGz04ZR2R1lZvhmC4Y.jpg',
  'jessica chastain': 'https://image.tmdb.org/t/p/w185/lodMzLKSdrPcBry6TdoDsMN3Vge.jpg',
  'robert downey jr.': 'https://image.tmdb.org/t/p/w185/5qHNjhtjMD4YWH3UP0rm4tKwxCL.jpg',
  'chris evans': 'https://image.tmdb.org/t/p/w185/8CgFKCZJVwZxa1F88n8drEux0vT.jpg',
  'scarlett johansson': 'https://image.tmdb.org/t/p/w185/druW5adKddizHNSoPbI0q7Mvn0K.jpg',
  'morgan freeman': 'https://image.tmdb.org/t/p/w185/jPsLqiYGSofU4s6BjrxnefMfabb.jpg',
  'tim robbins': 'https://image.tmdb.org/t/p/w185/hsCu1JUzQQ4pl7uFxAVFLOs9yHh.jpg',
};

export default function MovieDetailPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await movieService.getById(id);
        setMovie(res.data.movie);
      } catch (error) {
        console.error('Failed to fetch movie:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  if (loading) return <LoadingSpinner size="lg" className="py-40 animate-pulse" />;
  
  if (!movie) return (
    <div className="text-center py-40 text-gray-500 min-h-screen bg-[#020205] pt-32">
      <p className="text-5xl mb-4">🎬</p>
      <p className="text-lg">Movie not found.</p>
      <Link to="/movies" className="btn-primary mt-6 inline-block">Back to Movies</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020205] text-white pt-28 pb-16 relative overflow-hidden">
      {/* Cinematic Blur Background Cover */}
      <div className="absolute top-0 inset-x-0 h-[500px] overflow-hidden pointer-events-none z-0">
        {movie.posterUrl && (
          <img
            src={movie.posterUrl}
            alt=""
            className="w-full h-full object-cover blur-[120px] scale-125 opacity-[0.15]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#020205]/60 to-[#020205]" />
      </div>

      {/* Glow Mesh Background */}
      <div className="spot-purple w-[500px] h-[500px] top-[15%] right-[-10%] z-0" />
      <div className="spot-indigo w-[400px] h-[400px] bottom-[10%] left-[-5%] z-0" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 animate-fade-in">
        {/* Back Link */}
        <Link to="/movies" className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-gray-400 hover:text-white mb-8 transition-colors">
          <span>←</span> Back to all movies
        </Link>

        <div className="flex flex-col md:flex-row gap-10">
          
          {/* ================= LEFT COLUMN: POSTER ================= */}
          <div className="w-full md:w-80 shrink-0">
            <div className="aspect-[2/3] rounded-[32px] overflow-hidden border border-white/10 shadow-[0_30px_70px_rgba(0,0,0,0.8),0_0_40px_rgba(139,92,246,0.15)] bg-white/[0.01] relative group">
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={`${movie.title} poster`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl bg-dark-900">🎬</div>
              )}
              {/* Overlaid Rating badge on poster */}
              <span className="absolute top-4 left-4 bg-primary-600/90 backdrop-blur-md text-white text-[10px] uppercase tracking-widest font-extrabold px-3.5 py-1.5 rounded-full border border-white/10 shadow-lg">
                {movie.rating}
              </span>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: DETAILS ================= */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              {/* Title & Language */}
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none text-white">
                  {movie.title}
                </h1>
                <span className="bg-white/5 border border-white/10 text-gray-300 text-[10px] uppercase tracking-widest font-extrabold px-3 py-1 rounded-lg">
                  {movie.language}
                </span>
              </div>

              {/* Movie Meta Information */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 font-bold uppercase tracking-wider mb-6">
                <span>{new Date(movie.releaseDate).getFullYear()}</span>
                <span className="text-gray-600 font-normal select-none">•</span>
                <span>{movie.duration} min</span>
                {movie.director && (
                  <>
                    <span className="text-gray-600 font-normal select-none">•</span>
                    <span className="text-primary-400 font-extrabold">Dir. {movie.director}</span>
                  </>
                )}
              </div>

              {/* Genres as Capsules */}
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genre?.map((g) => (
                  <span key={g} className="bg-primary-500/10 border border-primary-500/15 text-primary-300 text-[10px] uppercase tracking-wider font-extrabold px-3.5 py-1 rounded-full">
                    {g}
                  </span>
                ))}
              </div>

              {/* Rating */}
              {movie.averageRating > 0 && (
                <div className="flex items-center gap-2.5 mb-6 bg-white/[0.02] border border-white/5 w-fit px-4 py-2.5 rounded-2xl backdrop-blur-md shadow-lg">
                  <span className="text-yellow-400 text-2xl leading-none">★</span>
                  <div>
                    <div className="text-sm font-black text-white leading-none">
                      {movie.averageRating.toFixed(1)} <span className="text-[10px] text-gray-500 font-normal">/ 10</span>
                    </div>
                    <span className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">{movie.totalReviews.toLocaleString()} Ratings</span>
                  </div>
                </div>
              )}

              {/* Synopsis */}
              <div className="mb-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2">Synopsis</h3>
                <p className="text-gray-300 leading-relaxed font-light text-sm md:text-base">
                  {movie.description}
                </p>
              </div>

              {/* ================= CAST CAROUSEL (District Circular Style) ================= */}
              {movie.cast?.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Starring Cast</h3>
                  
                  {/* Cast Circular Portrait List */}
                  <div className="flex gap-5 overflow-x-auto scrollbar-none pb-4">
                    {movie.cast.map((c, i) => {
                      const actorKey = c.name.trim().toLowerCase();
                      const imageUrl = ACTOR_IMAGES[actorKey] || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`;
                      return (
                        <div key={i} className="flex flex-col items-center text-center shrink-0 w-24 group">
                          {/* Circular Avatar */}
                          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-primary-500/80 shadow-xl shadow-black/80 transition-all duration-300 transform group-hover:scale-105 bg-[#0b0a14]">
                            <img
                              src={imageUrl}
                              alt={c.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              loading="lazy"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`;
                              }}
                            />
                          </div>
                          
                          {/* Actor details */}
                          <span className="text-[11px] font-bold text-white mt-3 truncate w-full" title={c.name}>
                            {c.name}
                          </span>
                          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wide truncate w-full mt-0.5" title={c.role}>
                            {c.role || 'Actor'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Book Tickets Action */}
            <div className="pt-6 border-t border-white/[0.04] mt-6 flex">
              <Link
                to={`/movies/${movie._id}/showtimes`}
                className="bg-primary-600 hover:bg-primary-500 text-white font-black text-xs uppercase tracking-widest py-4 px-12 rounded-2xl shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 text-center w-full sm:w-auto"
              >
                Book Tickets Now
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
