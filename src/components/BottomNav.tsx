import { Home, MessageSquare, List, Film } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'discover' | 'lists';
  onTabChange: (tab: 'home' | 'discover' | 'lists') => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-gray-900 border-r border-gray-800 z-50">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-8 border-b border-gray-800">
          <Film className="text-red-500" size={32} />
          <h1 className="text-white text-2xl">CineSwipe</h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <button
            onClick={() => onTabChange('home')}
            className={`flex items-center gap-4 w-full px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'home'
                ? 'bg-red-500 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <Home size={24} />
            <span className="text-base">Home</span>
          </button>
          
          <button
            onClick={() => onTabChange('discover')}
            className={`flex items-center gap-4 w-full px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'discover'
                ? 'bg-red-500 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <MessageSquare size={24} />
            <span className="text-base">Discover</span>
          </button>
          
          <button
            onClick={() => onTabChange('lists')}
            className={`flex items-center gap-4 w-full px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'lists'
                ? 'bg-red-500 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <List size={24} />
            <span className="text-base">My Lists</span>
          </button>
        </nav>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-gray-800 safe-area-bottom z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          <button
            onClick={() => onTabChange('home')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === 'home' ? 'text-red-500' : 'text-gray-400'
            }`}
          >
            <Home size={24} />
            <span className="text-xs mt-1">Home</span>
          </button>
          
          <button
            onClick={() => onTabChange('discover')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === 'discover' ? 'text-red-500' : 'text-gray-400'
            }`}
          >
            <MessageSquare size={24} />
            <span className="text-xs mt-1">Discover</span>
          </button>
          
          <button
            onClick={() => onTabChange('lists')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === 'lists' ? 'text-red-500' : 'text-gray-400'
            }`}
          >
            <List size={24} />
            <span className="text-xs mt-1">My Lists</span>
          </button>
        </div>
      </div>
    </>
  );
}
