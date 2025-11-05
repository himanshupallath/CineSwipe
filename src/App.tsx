import { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { ChatbotScreen } from './components/ChatbotScreen';
import { SwipeScreen } from './components/SwipeScreen';
import { MovieDetailsScreen } from './components/MovieDetailsScreen';
import { MyListsScreen } from './components/MyListsScreen';
import { BottomNav } from './components/BottomNav';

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

type Screen = 'home' | 'discover' | 'swipe' | 'details' | 'lists';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [activeTab, setActiveTab] = useState<'home' | 'discover' | 'lists'>('home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [chatQuery, setChatQuery] = useState('');
  
  // Generate a simple user ID (in production, this would come from authentication)
  const userId = 'demo-user-1';

  const handleTabChange = (tab: 'home' | 'discover' | 'lists') => {
    setActiveTab(tab);
    if (tab === 'home') {
      setCurrentScreen('home');
    } else if (tab === 'discover') {
      setCurrentScreen('discover');
    } else if (tab === 'lists') {
      setCurrentScreen('lists');
    }
  };

  const handleQuerySubmit = (query: string) => {
    setChatQuery(query);
    setCurrentScreen('swipe');
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setCurrentScreen('details');
  };

  const handleBackFromSwipe = () => {
    setCurrentScreen('discover');
    setActiveTab('discover');
  };

  const handleBackFromDetails = () => {
    // Return to the previous screen based on context
    if (activeTab === 'lists') {
      setCurrentScreen('lists');
    } else if (chatQuery) {
      setCurrentScreen('swipe');
    } else {
      setCurrentScreen('home');
    }
  };

  return (
    <div className="min-h-screen bg-black flex">
      {/* Side Navigation - Desktop */}
      <div className="hidden lg:block">
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Render appropriate screen */}
        {currentScreen === 'home' && (
          <HomeScreen onMovieClick={handleMovieClick} />
        )}

        {currentScreen === 'discover' && (
          <ChatbotScreen onQuerySubmit={handleQuerySubmit} />
        )}

        {currentScreen === 'swipe' && chatQuery && (
          <SwipeScreen
            query={chatQuery}
            userId={userId}
            onBack={handleBackFromSwipe}
            onMovieDetails={handleMovieClick}
          />
        )}

        {currentScreen === 'details' && selectedMovie && (
          <MovieDetailsScreen
            movie={selectedMovie}
            userId={userId}
            onBack={handleBackFromDetails}
          />
        )}

        {currentScreen === 'lists' && (
          <MyListsScreen userId={userId} onMovieClick={handleMovieClick} />
        )}
      </div>

      {/* Bottom Navigation - Mobile */}
      <div className="lg:hidden">
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        * {
          -webkit-tap-highlight-color: transparent;
        }
        
        html, body {
          overflow-x: hidden;
          overscroll-behavior: none;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
