import { useState } from 'react';
import { ArrowLeft, Heart, Check, Plus, X } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Movie {
  id: number;
  title: string;
  year: number;
  genres: string[];
  cast: string[];
  director: string;
  plot: string;
  poster: string;
  voteAverage: number;
  budget?: number;
  revenue?: number;
  keywords: string[];
}

interface MovieDetailsScreenProps {
  movie: Movie;
  userId: string;
  onBack: () => void;
}

export function MovieDetailsScreen({ movie, userId, onBack }: MovieDetailsScreenProps) {
  const [addedToWatchlist, setAddedToWatchlist] = useState(false);
  const [addedToWatched, setAddedToWatched] = useState(false);

  const handleAddToWatchlist = async () => {
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/user/${userId}/watchlist`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ movieId: movie.id })
        }
      );
      setAddedToWatchlist(true);
      setTimeout(() => setAddedToWatchlist(false), 2000);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const handleAddToWatched = async () => {
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/user/${userId}/watched`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ movieId: movie.id })
        }
      );
      setAddedToWatched(true);
      setTimeout(() => setAddedToWatched(false), 2000);
    } catch (error) {
      console.error('Error adding to watched list:', error);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-black pb-20 lg:pb-8 lg:pl-64">
      <div className="max-w-5xl mx-auto">
        {/* Header with backdrop */}
        <div className="relative">
          <div className="relative h-96 lg:h-[500px]">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover lg:object-contain lg:bg-gray-900"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
            
            {/* Back button */}
            <button
              onClick={onBack}
              className="absolute top-4 left-4 lg:left-8 w-10 h-10 lg:w-12 lg:h-12 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
            >
              <ArrowLeft size={24} />
            </button>

            {/* Rating */}
            <div className="absolute top-4 right-4 lg:right-8 bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-full flex items-center gap-2">
              <span className="text-yellow-400">★</span>
              <span className="text-xl">{movie.voteAverage.toFixed(1)}</span>
              <span className="text-sm text-gray-300">/10</span>
            </div>
          </div>

          {/* Title and year */}
          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
            <h1 className="text-white mb-2 text-2xl lg:text-3xl">{movie.title}</h1>
            <div className="flex items-center gap-3 text-gray-300 text-sm lg:text-base">
              <span>{movie.year}</span>
              <span>•</span>
              <span>{movie.genres[0]}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 lg:px-8 py-4 lg:py-6 flex gap-3">
        <button
          onClick={handleAddToWatchlist}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full transition-all ${
            addedToWatchlist
              ? 'bg-green-500 text-white'
              : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          {addedToWatchlist ? (
            <>
              <Check size={20} />
              <span>Added!</span>
            </>
          ) : (
            <>
              <Heart size={20} />
              <span>Add to Watchlist</span>
            </>
          )}
        </button>

        <button
          onClick={handleAddToWatched}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full transition-all ${
            addedToWatched
              ? 'bg-green-500 text-white'
              : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
          }`}
        >
          {addedToWatched ? (
            <>
              <Check size={20} />
              <span>Marked Watched</span>
            </>
          ) : (
            <>
              <Plus size={20} />
              <span>Already Watched</span>
            </>
          )}
        </button>
      </div>

        {/* Content */}
        <div className="px-6 lg:px-8 pb-8">
          {/* Genres */}
          <div className="mb-6 lg:mb-8">
            <h3 className="text-white mb-3 text-lg lg:text-xl">Genres</h3>
            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre, index) => (
                <span
                  key={index}
                  className="bg-white/10 text-white px-4 py-2 rounded-full border border-white/20 text-sm lg:text-base"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>

          {/* Plot */}
          <div className="mb-6 lg:mb-8">
            <h3 className="text-white mb-3 text-lg lg:text-xl">Synopsis</h3>
            <p className="text-gray-300 leading-relaxed text-sm lg:text-base">{movie.plot}</p>
          </div>

          {/* Cast */}
          <div className="mb-6 lg:mb-8">
            <h3 className="text-white mb-3 text-lg lg:text-xl">Cast</h3>
            <div className="flex flex-wrap gap-2">
              {movie.cast.map((actor, index) => (
                <span
                  key={index}
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm lg:text-base"
                >
                  {actor}
                </span>
              ))}
            </div>
          </div>

          {/* Director */}
          <div className="mb-6 lg:mb-8">
            <h3 className="text-white mb-3 text-lg lg:text-xl">Director</h3>
            <p className="text-gray-300 text-sm lg:text-base">{movie.director}</p>
          </div>

          {/* Keywords */}
          {movie.keywords && movie.keywords.length > 0 && (
            <div className="mb-6 lg:mb-8">
              <h3 className="text-white mb-3 text-lg lg:text-xl">Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {movie.keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="bg-purple-900/30 text-purple-300 px-3 py-1 rounded-full text-sm border border-purple-500/20"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Budget & Revenue */}
          {(movie.budget || movie.revenue) && (
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-800 p-4 lg:p-6 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Budget</p>
                <p className="text-white text-lg lg:text-xl">{formatCurrency(movie.budget)}</p>
              </div>
              <div className="bg-gray-800 p-4 lg:p-6 rounded-lg">
                <p className="text-gray-400 text-sm mb-1">Revenue</p>
                <p className="text-white text-lg lg:text-xl">{formatCurrency(movie.revenue)}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
