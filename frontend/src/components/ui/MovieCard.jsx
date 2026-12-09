import { Link } from 'react-router-dom';

export default function MovieCard({ movie }) {
  const releaseYear = movie.releaseDate
    ? new Date(movie.releaseDate).getFullYear()
    : '';

  return (
    <Link
      to={`/movies/${movie._id}`}
      className="group block w-full transition-all duration-300 hover:-translate-y-2 select-none"
    >
      {/* Poster Container (100% Bright, Hover Glow) */}
      <div className="relative aspect-[2/3] w-full rounded-[20px] border border-white/5 overflow-hidden bg-white/[0.01] transition-all duration-500 group-hover:border-primary-500/40 group-hover:shadow-[0_8px_30px_rgba(139,92,246,0.25)]">
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-dark-900">🎬</div>
        )}

        {/* Sleek Floating Badges */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-1.5">
          <span className="bg-primary-600/90 backdrop-blur-md text-white text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md border border-white/10 shadow-lg">
            {movie.rating}
          </span>
          {movie.averageRating > 0 && (
            <span className="bg-black/60 backdrop-blur-md text-yellow-400 text-[9px] font-extrabold px-2 py-0.5 rounded-md border border-white/5 flex items-center gap-1 shadow-lg">
              ★ {movie.averageRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* Details Below Poster (District Style) */}
      <div className="mt-3.5 px-1">
        {/* Title */}
        <h3 className="font-extrabold text-white text-sm md:text-base leading-tight tracking-tight line-clamp-1 group-hover:text-primary-300 transition-colors duration-300">
          {movie.title}
        </h3>

        {/* Rating and Metadata Row */}
        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
          <span>{releaseYear}</span>
          <span className="text-gray-600">•</span>
          <span>{movie.duration} min</span>
        </div>

        {/* Genres row */}
        <div className="flex flex-wrap gap-1 mt-2">
          {movie.genre?.slice(0, 2).map((g) => (
            <span
              key={g}
              className="text-[8px] font-black uppercase tracking-wider text-primary-300 bg-primary-500/10 px-2 py-0.5 rounded-full border border-primary-500/10"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
