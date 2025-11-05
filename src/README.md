# 🎬 CineSwipe - AI-Powered Movie Discovery Platform

> A modern, voice-enabled movie discovery app with Tinder-style swiping and comprehensive TMDB integration.

![Version](https://img.shields.io/badge/version-2.0-blue)
![Status](https://img.shields.io/badge/status-ready-green)

## ✨ Features

### 🎭 Movie Discovery
- **AI Chatbot** - Natural language movie recommendations
- **Voice Input** - Speak your movie preferences
- **Swipe Interface** - Tinder-style movie browsing
- **Smart Recommendations** - Content-based filtering with mood detection
- **Comprehensive Database** - Support for 2000+ TMDB movies

### 📱 User Experience
- **Responsive Design** - Optimized for mobile, tablet, and desktop
- **Dark Cinema Theme** - Professional aesthetic with red accents
- **Desktop Sidebar** - Full navigation sidebar on large screens
- **Watchlist Management** - Track movies you want to watch
- **Watched List** - Mark and exclude movies you've already seen

### 🎯 Advanced Features
- **Mood-Based Search** - Find movies by feeling (exciting, emotional, funny, etc.)
- **Multi-Factor Matching** - Search by genre, cast, director, keywords, plot
- **Quality Filtering** - Automatic curation of high-rated movies
- **Personalized Exclusions** - Never see the same recommendation twice
- **Budget & Revenue Data** - Comprehensive movie metadata

## 🚀 Quick Start

### For First-Time Users

1. **Open the app** - It works immediately with sample data!
2. **Explore** - Browse movies, try the chatbot, start swiping
3. **Optional**: Upload your TMDB dataset for 2000+ movies

### For Full Database Setup

1. **Check Database Status**
   - Click the 🗄️ Database icon in the top-right corner
   - See current status (Sample vs CSV data)

2. **Upload Your CSV Data**
   - Get TMDB dataset: `movies_metadata.csv`, `credits.csv`, `keywords.csv`
   - Follow instructions in `DATA_UPLOAD_INSTRUCTIONS.md`
   - Edit `/supabase/functions/server/csv_data.tsx`

3. **Reload Database**
   - Click "Reload Database" in the status modal
   - Wait 10-30 seconds for processing
   - Enjoy 2000+ curated movies!

## 📚 Documentation

- **[Quick Start Guide](QUICK_START.md)** - Get started in 5 minutes
- **[Data Upload Instructions](DATA_UPLOAD_INSTRUCTIONS.md)** - Detailed CSV upload guide
- **[Changelog](CHANGELOG.md)** - Version history and features
- **[Attributions](Attributions.md)** - Credits and licenses

## 🏗️ Architecture

### Frontend (React + TypeScript)
```
/components
  ├── HomeScreen.tsx          # Main browsing interface
  ├── ChatbotScreen.tsx       # AI-powered discovery
  ├── SwipeScreen.tsx         # Tinder-style interface
  ├── MovieDetailsScreen.tsx  # Detailed movie info
  ├── MyListsScreen.tsx       # Watchlist & watched
  ├── BottomNav.tsx           # Adaptive navigation
  └── DatabaseStatus.tsx      # DB management
```

### Backend (Supabase Edge Functions)
```
/supabase/functions/server
  ├── index.tsx              # API endpoints
  ├── movie_data_loader.tsx  # CSV parser
  ├── csv_data.tsx           # CSV storage
  ├── csv_validator.tsx      # Data validation
  └── kv_store.tsx           # Database utilities
```

## 🎨 Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Supabase Edge Functions (Deno)
- **Database**: Supabase KV Store
- **Icons**: Lucide React
- **Animation**: Motion (Framer Motion)
- **UI Components**: Shadcn/ui

## 🎯 API Endpoints

All endpoints are prefixed with `/make-server-69cdc15f/`

- `GET /init` - Initialize/reload database
- `GET /movies` - Fetch all movies (with optional filters)
- `POST /recommend` - Get personalized recommendations
- `GET /search?q=query` - Search movies
- `GET /user/:userId/lists` - Get user's watchlist and watched
- `POST /user/:userId/watchlist` - Add to watchlist
- `DELETE /user/:userId/watchlist/:movieId` - Remove from watchlist
- `POST /user/:userId/watched` - Mark as watched
- `DELETE /user/:userId/watched/:movieId` - Unmark as watched

## 🔍 Search Examples

Try these queries in the chatbot:

**By Mood:**
```
- "Something exciting and action-packed"
- "I want to cry"
- "Make me laugh"
- "I need a feel-good movie"
```

**By Genre:**
```
- "Best sci-fi movies"
- "Romantic comedies"
- "Psychological thrillers"
```

**By People:**
```
- "Movies with Tom Hanks"
- "Christopher Nolan films"
- "Anything directed by Spielberg"
```

**By Characteristics:**
```
- "Classic 90s movies"
- "Recent blockbusters"
- "Short films under 2 hours"
- "Epic long movies"
```

## 📊 Movie Data Structure

```typescript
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
  runtime?: number;
  keywords: string[];
  tagline?: string;
  popularity?: number;
  originalLanguage?: string;
  imdbId?: string;
}
```

## 🎛️ Configuration

### Adjust Number of Movies
Edit `/supabase/functions/server/movie_data_loader.tsx`:
```typescript
// Line 156 - Change 2000 to your desired number
return finalMovies.slice(0, 2000);
```

### Adjust Quality Threshold
Edit `/supabase/functions/server/movie_data_loader.tsx`:
```typescript
// Line 142 - Change 5.0 to your desired minimum rating
if (movie.voteAverage === undefined || movie.voteAverage < 5.0) continue;
```

### Customize Poster Fallback
Edit `/supabase/functions/server/movie_data_loader.tsx`:
```typescript
// Line 100 - Change placeholder URL
return 'https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Poster';
```

## 🐛 Troubleshooting

### No Movies Showing
1. Check Database Status modal
2. Verify CSV data is uploaded
3. Try reloading database
4. Check browser console for errors

### Slow Performance
1. Reduce dataset to 10,000 rows
2. Use `links_small.csv` instead of `links.csv`
3. Clear browser cache
4. Check network tab for failed requests

### CSV Upload Issues
1. Ensure CSV files have headers
2. Check for special characters (escape backticks)
3. Try with smaller subset first
4. Verify CSV format matches TMDB structure

### Search Not Working
1. Ensure database is initialized
2. Check that movies are loaded (Database Status)
3. Try simpler search terms
4. Verify network requests in browser DevTools

## 🔒 Data Privacy

- All movie data processed locally
- No user data sent to external services
- User preferences stored in Supabase KV
- TMDB poster URLs used with attribution

## 📄 License

This project uses:
- TMDB data (requires attribution)
- Shadcn/ui components (MIT)
- Lucide icons (ISC)
- Other dependencies (see package.json)

## 🙏 Attributions

- **TMDB** - Movie data and poster images
- **Shadcn/ui** - UI component library
- **Lucide** - Icon library
- **Supabase** - Backend infrastructure

See [Attributions.md](Attributions.md) for complete credits.

## 📈 Roadmap

### Planned Features
- [ ] User ratings and collaborative filtering
- [ ] Similar movie recommendations
- [ ] Advanced filter UI (year, rating, runtime sliders)
- [ ] Multi-language support
- [ ] Trailer integration
- [ ] Social features (share lists)
- [ ] Streaming availability data
- [ ] Movie collection grouping

### Under Consideration
- [ ] User accounts and authentication
- [ ] Export watchlist to CSV
- [ ] Integration with IMDb
- [ ] Personalized homepage
- [ ] Movie trivia and facts

## 🤝 Contributing

While this is a personal project, suggestions are welcome!

1. Check existing issues
2. Create detailed bug reports
3. Suggest features via issues
4. Share your customizations

## 📞 Support

- **Documentation**: See `/DATA_UPLOAD_INSTRUCTIONS.md`
- **Quick Help**: See `/QUICK_START.md`
- **Issues**: Check browser console for errors
- **Database**: Use Database Status modal

## 🎉 Acknowledgments

Special thanks to:
- TMDB for the comprehensive movie database
- Supabase for the excellent backend platform
- The React and TypeScript communities
- All open-source contributors

---

**Version**: 2.0  
**Last Updated**: 2024  
**Status**: Production Ready ✅

Enjoy discovering your next favorite movie! 🍿🎬
