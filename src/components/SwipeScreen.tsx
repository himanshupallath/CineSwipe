import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { Heart, X, Info, ArrowLeft } from 'lucide-react';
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
  keywords: string[];
}

interface SwipeScreenProps {
  query: string;
  userId: string;
  onBack: () => void;
  onMovieDetails: (movie: Movie) => void;
}

export function SwipeScreen({ query, userId, onBack, onMovieDetails }: SwipeScreenProps) {
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    fetchRecommendations();
  }, [query]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/recommend`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ query, userId })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await response.json();
      setRecommendations(data.recommendations || []);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (movie: Movie) => {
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
      console.log('Added to watchlist:', movie.title);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    if (currentIndex >= recommendations.length) return;

    const currentMovie = recommendations[currentIndex];
    
    setSwipeDirection(direction);
    
    if (direction === 'right') {
      handleLike(currentMovie);
    }

    setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
      setSwipeDirection(null);
    }, 300);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-gray-900 to-black text-white pb-20 lg:pb-0 lg:pl-64">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-500 mb-4"></div>
        <p>Finding perfect movies for you...</p>
        <p className="text-sm text-gray-400 mt-2">"{query}"</p>
      </div>
    );
  }

  if (currentIndex >= recommendations.length) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-gray-900 to-black text-white pb-20 lg:pb-0 lg:pl-64 px-4">
        <div className="text-center">
          <h2 className="mb-4">No more recommendations!</h2>
          <p className="text-gray-400 mb-6">Try a different query to discover more movies.</p>
          <button
            onClick={onBack}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-full transition-colors"
          >
            Back to Discover
          </button>
        </div>
      </div>
    );
  }

  const currentMovie = recommendations[currentIndex];

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 to-black pb-20 lg:pb-0 lg:pl-64">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/50 backdrop-blur-md border-b border-white/10 p-4 lg:p-6">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <button
            onClick={onBack}
            className="text-white hover:text-red-500 transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="text-center">
            <h2 className="text-white">Swipe to Discover</h2>
            <p className="text-xs text-gray-400">{currentIndex + 1} / {recommendations.length}</p>
          </div>
          <div className="w-6"></div>
        </div>
      </div>

      {/* Card Stack */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="relative w-full max-w-sm lg:max-w-md h-[600px] lg:h-[650px]">
          {/* Next card preview */}
          {currentIndex + 1 < recommendations.length && (
            <div className="absolute inset-0 bg-gray-800 rounded-3xl shadow-2xl transform scale-95 opacity-50"></div>
          )}

          {/* Current card */}
          <SwipeCard
            movie={currentMovie}
            onSwipe={handleSwipe}
            onDetails={() => onMovieDetails(currentMovie)}
            swipeDirection={swipeDirection}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sticky bottom-16 lg:bottom-8 px-4 pb-4 lg:pb-8">
        <div className="max-w-sm lg:max-w-md mx-auto flex items-center justify-center gap-6 lg:gap-10">
          <button
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 lg:w-20 lg:h-20 bg-white/10 hover:bg-white/20 border-2 border-red-500 rounded-full flex items-center justify-center transition-all transform hover:scale-110"
          >
            <X className="text-red-500" size={32} />
          </button>

          <button
            onClick={() => onMovieDetails(currentMovie)}
            className="w-14 h-14 lg:w-16 lg:h-16 bg-white/10 hover:bg-white/20 border-2 border-blue-400 rounded-full flex items-center justify-center transition-all transform hover:scale-110"
          >
            <Info className="text-blue-400" size={24} />
          </button>

          <button
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 lg:w-20 lg:h-20 bg-white/10 hover:bg-white/20 border-2 border-green-500 rounded-full flex items-center justify-center transition-all transform hover:scale-110"
          >
            <Heart className="text-green-500" size={32} />
          </button>
        </div>
      </div>
    </div>
  );
}

interface SwipeCardProps {
  movie: Movie;
  onSwipe: (direction: 'left' | 'right') => void;
  onDetails: () => void;
  swipeDirection: 'left' | 'right' | null;
}

function SwipeCard({ movie, onSwipe, onDetails, swipeDirection }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const handleDragEnd = (_event: any, info: any) => {
    if (info.offset.x > 100) {
      onSwipe('right');
    } else if (info.offset.x < -100) {
      onSwipe('left');
    }
  };

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={swipeDirection ? {
        x: swipeDirection === 'right' ? 500 : -500,
        opacity: 0,
        transition: { duration: 0.3 }
      } : {}}
    >
      <div
        onClick={onDetails}
        className="w-full h-full bg-gray-800 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Movie Poster */}
        <div className="relative h-[400px] overflow-hidden">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-800 via-transparent to-transparent"></div>
          
          {/* Rating Badge */}
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full flex items-center gap-1">
            <span className="text-yellow-400">★</span>
            <span>{movie.voteAverage.toFixed(1)}</span>
          </div>
        </div>

        {/* Movie Info */}
        <div className="p-6">
          <h3 className="text-white mb-2">{movie.title}</h3>
          <div className="flex items-center gap-2 mb-3 text-sm text-gray-400">
            <span>{movie.year}</span>
            <span>•</span>
            <span>{movie.genres.join(', ')}</span>
          </div>
          
          <p className="text-gray-300 text-sm mb-4 line-clamp-3">{movie.plot}</p>
          
          <div className="flex flex-wrap gap-2">
            {movie.genres.slice(0, 3).map((genre, index) => (
              <span
                key={index}
                className="bg-white/10 text-white text-xs px-3 py-1 rounded-full"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Swipe indicators */}
      <motion.div
        className="absolute top-20 right-8 bg-green-500 text-white px-6 py-3 rounded-lg rotate-12 opacity-0"
        style={{
          opacity: useTransform(x, [0, 100], [0, 1])
        }}
      >
        <Heart size={32} />
      </motion.div>
      
      <motion.div
        className="absolute top-20 left-8 bg-red-500 text-white px-6 py-3 rounded-lg -rotate-12 opacity-0"
        style={{
          opacity: useTransform(x, [-100, 0], [1, 0])
        }}
      >
        <X size={32} />
      </motion.div>
    </motion.div>
  );
}
