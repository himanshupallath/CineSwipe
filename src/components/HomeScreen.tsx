import { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronLeft, Search, Database } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { DatabaseStatus } from './DatabaseStatus';

interface Movie {
  id: number;
  title: string;
  year: number;
  genres: string[];
  poster: string;
  voteAverage: number;
}

interface HomeScreenProps {
  onMovieClick: (movie: Movie) => void;
}

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  onMovieClick: (movie: Movie) => void;
}

function MovieCarousel({ title, movies, onMovieClick }: MovieCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (movies.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400;
      const newScrollLeft =
        direction === 'left'
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="mb-8 lg:mb-12">
      <div className="flex items-center justify-between mb-3 px-4 lg:px-0">
        <h2 className="text-white text-lg lg:text-xl">{title}</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll('left')}
            className="w-8 h-8 lg:w-10 lg:h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="text-white" size={20} />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-8 h-8 lg:w-10 lg:h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
          >
            <ChevronRight className="text-white" size={20} />
          </button>
        </div>
      </div>
      <div
        ref={scrollContainerRef}
        className="flex gap-3 lg:gap-4 overflow-x-auto px-4 lg:px-0 pb-2 scrollbar-hide"
      >
        {movies.map(movie => (
          <div
            key={movie.id}
            onClick={() => onMovieClick(movie)}
            className="flex-shrink-0 w-32 lg:w-44 cursor-pointer transform transition-transform hover:scale-105"
          >
            <div className="relative rounded-lg overflow-hidden shadow-lg mb-2">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-48 lg:h-64 object-cover"
              />
              <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                ★ {movie.voteAverage.toFixed(1)}
              </div>
            </div>
            <p className="text-white text-sm line-clamp-2">{movie.title}</p>
            <p className="text-gray-400 text-xs">{movie.year}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeScreen({ onMovieClick }: HomeScreenProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDbStatus, setShowDbStatus] = useState(false);
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const results = movies.filter(
        (movie) =>
          movie.title.toLowerCase().includes(query) ||
          movie.genres.some((genre) => genre.toLowerCase().includes(query))
      );
      setFilteredMovies(results);
    } else {
      setFilteredMovies([]);
    }
  }, [searchQuery, movies]);

  const fetchMovies = async () => {
    try {
      // Initialize database first
      await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/init`, {
        headers: { Authorization: `Bearer ${publicAnonKey}` }
      });

      // Fetch all movies
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/movies`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch movies');
      }
      
      const data = await response.json();
      setMovies(data.movies || []);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMoviesByGenre = (genre: string) => {
    return movies.filter(m => m.genres.includes(genre));
  };

  const getTrendingMovies = () => {
    return [...movies].sort((a, b) => b.voteAverage - a.voteAverage).slice(0, 10);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Loading movies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-20 lg:pb-8 lg:pl-64">
      {/* Database Status Modal */}
      {showDbStatus && <DatabaseStatus onClose={() => setShowDbStatus(false)} />}
      
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-b from-black to-black/95 backdrop-blur-md pt-6 pb-4 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex-1">
              <h1 className="text-white text-center lg:text-left lg:hidden">CineSwipe</h1>
            </div>
            <button
              onClick={() => setShowDbStatus(true)}
              className="lg:absolute lg:right-8 lg:top-6 p-2 hover:bg-gray-800 rounded-lg transition-colors group"
              title="Database Status"
            >
              <Database className="text-gray-400 group-hover:text-red-500 transition-colors" size={20} />
            </button>
          </div>
          <p className="text-gray-400 text-center lg:text-left text-sm mb-4">Discover your next favorite movie</p>
          
          {/* Search Bar */}
          <div className="relative max-w-2xl lg:max-w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies by title or genre..."
              className="w-full bg-gray-900 text-white placeholder-gray-400 pl-10 pr-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 border border-gray-700"
            />
          </div>
        </div>
      </div>

      {/* Search Results */}
      {searchQuery && (
        <div className="px-4 lg:px-8 mt-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-white mb-3">
              Search Results {filteredMovies.length > 0 && `(${filteredMovies.length})`}
            </h2>
            {filteredMovies.length > 0 ? (
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 lg:gap-4">
                {filteredMovies.map((movie) => (
                  <div
                    key={movie.id}
                    onClick={() => onMovieClick(movie)}
                    className="cursor-pointer transform transition-transform hover:scale-105"
                  >
                    <div className="relative rounded-lg overflow-hidden shadow-lg mb-2">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-full h-40 lg:h-52 object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        ★ {movie.voteAverage.toFixed(1)}
                      </div>
                    </div>
                    <p className="text-white text-xs line-clamp-2">{movie.title}</p>
                    <p className="text-gray-400 text-xs">{movie.year}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">No movies found</p>
            )}
          </div>
        </div>
      )}

      {/* Carousels */}
      {!searchQuery && (
        <div className="mt-4 max-w-7xl lg:mx-auto lg:px-4">
          <MovieCarousel title="Trending Now" movies={getTrendingMovies()} onMovieClick={onMovieClick} />
          <MovieCarousel title="Action & Adventure" movies={getMoviesByGenre('Action')} onMovieClick={onMovieClick} />
          <MovieCarousel title="Drama" movies={getMoviesByGenre('Drama')} onMovieClick={onMovieClick} />
          <MovieCarousel title="Comedy" movies={getMoviesByGenre('Comedy')} onMovieClick={onMovieClick} />
          <MovieCarousel title="Science Fiction" movies={getMoviesByGenre('Science Fiction')} onMovieClick={onMovieClick} />
          <MovieCarousel title="Thriller" movies={getMoviesByGenre('Thriller')} onMovieClick={onMovieClick} />
          <MovieCarousel title="Animation" movies={getMoviesByGenre('Animation')} onMovieClick={onMovieClick} />
        </div>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .safe-area-bottom {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>
    </div>
  );
}
