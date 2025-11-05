import { useState, useEffect } from 'react';
import { Search, Trash2, Heart, Eye, Plus } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Movie {
  id: number;
  title: string;
  year: number;
  genres: string[];
  poster: string;
  voteAverage: number;
}

interface MyListsScreenProps {
  userId: string;
  onMovieClick: (movie: Movie) => void;
}

export function MyListsScreen({ userId, onMovieClick }: MyListsScreenProps) {
  const [activeTab, setActiveTab] = useState<'watchlist' | 'watched'>('watchlist');
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [watched, setWatched] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchLists();
  }, [userId]);

  useEffect(() => {
    if (searchQuery.trim()) {
      searchMovies();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const fetchLists = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/user/${userId}/lists`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch lists');
      }

      const data = await response.json();
      setWatchlist(data.watchlist || []);
      setWatched(data.watched || []);
    } catch (error) {
      console.error('Error fetching lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchMovies = async () => {
    setSearching(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/search?q=${encodeURIComponent(searchQuery)}`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to search movies');
      }

      const data = await response.json();
      setSearchResults(data.results || []);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleRemoveFromWatchlist = async (movieId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/user/${userId}/watchlist/${movieId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      setWatchlist(prev => prev.filter(m => m.id !== movieId));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const handleRemoveFromWatched = async (movieId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-69cdc15f/user/${userId}/watched/${movieId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${publicAnonKey}` }
        }
      );
      setWatched(prev => prev.filter(m => m.id !== movieId));
    } catch (error) {
      console.error('Error removing from watched list:', error);
    }
  };

  const handleAddToWatched = async (movie: Movie) => {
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
      setWatched(prev => [...prev, movie]);
      setSearchQuery('');
      setSearchResults([]);
    } catch (error) {
      console.error('Error adding to watched list:', error);
    }
  };

  const renderMovieCard = (movie: Movie, listType: 'watchlist' | 'watched') => (
    <div
      key={movie.id}
      onClick={() => onMovieClick(movie)}
      className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors cursor-pointer"
    >
      <div className="flex">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-24 h-36 object-cover flex-shrink-0"
        />
        <div className="flex-1 p-3 flex flex-col justify-between">
          <div>
            <h4 className="text-white mb-1 line-clamp-2">{movie.title}</h4>
            <p className="text-gray-400 text-xs mb-2">{movie.year}</p>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="text-yellow-400">★</span>
              <span>{movie.voteAverage.toFixed(1)}</span>
            </div>
          </div>
          <button
            onClick={(e) => 
              listType === 'watchlist' 
                ? handleRemoveFromWatchlist(movie.id, e)
                : handleRemoveFromWatched(movie.id, e)
            }
            className="self-end mt-2 p-2 bg-red-500/20 hover:bg-red-500/40 rounded-full transition-colors"
          >
            <Trash2 className="text-red-400" size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black pb-20 lg:pb-0 lg:pl-64">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p>Loading your lists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-20 lg:pb-8 lg:pl-64">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-b from-black to-black/95 backdrop-blur-md pt-6 pb-4 px-4 lg:px-8 border-b border-gray-800">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-white text-center lg:text-left mb-4">My Lists</h1>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('watchlist')}
              className={`flex-1 lg:flex-initial lg:px-6 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'watchlist'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <Heart size={18} />
              <span>Watchlist ({watchlist.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('watched')}
              className={`flex-1 lg:flex-initial lg:px-6 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'watched'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              <Eye size={18} />
              <span>Watched ({watched.length})</span>
            </button>
          </div>

          {/* Search (only for "Already Watched" tab) */}
          {activeTab === 'watched' && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search to add movies you've watched..."
                className="w-full bg-gray-800 text-white placeholder-gray-400 pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 lg:px-8 py-4 lg:py-6">
        <div className="max-w-5xl mx-auto">
        {/* Search Results */}
        {searchQuery && activeTab === 'watched' && (
          <div className="mb-6">
            <h3 className="text-white mb-3">Search Results</h3>
            {searching ? (
              <div className="text-gray-400 text-center py-8">Searching...</div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-3">
                {searchResults.map(movie => (
                  <div
                    key={movie.id}
                    className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-20 h-30 object-cover flex-shrink-0"
                      />
                      <div className="flex-1 p-3 flex items-center justify-between">
                        <div>
                          <h4 className="text-white mb-1">{movie.title}</h4>
                          <p className="text-gray-400 text-sm">{movie.year}</p>
                        </div>
                        <button
                          onClick={() => handleAddToWatched(movie)}
                          className="p-2 bg-green-500 hover:bg-green-600 rounded-full transition-colors"
                        >
                          <Plus className="text-white" size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-400 text-center py-8">No results found</div>
            )}
          </div>
        )}

          {/* Lists */}
          {!searchQuery && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
              {activeTab === 'watchlist' ? (
                watchlist.length > 0 ? (
                  watchlist.map(movie => renderMovieCard(movie, 'watchlist'))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <Heart className="text-gray-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-400 mb-2">Your watchlist is empty</p>
                    <p className="text-gray-500 text-sm">Swipe right on movies to add them here</p>
                  </div>
                )
              ) : (
                watched.length > 0 ? (
                  watched.map(movie => renderMovieCard(movie, 'watched'))
                ) : (
                  <div className="col-span-full text-center py-12">
                    <Eye className="text-gray-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-400 mb-2">No movies marked as watched</p>
                    <p className="text-gray-500 text-sm">Search above to add movies you've already seen</p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
