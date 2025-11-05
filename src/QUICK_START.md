# CineSwipe - Quick Start Guide

## 🎬 Your Movie Database is Ready!

CineSwipe now has an advanced movie data system that can use your comprehensive TMDB dataset.

## 📊 Current Status

Click the **Database icon** (🗄️) in the top-right corner of the Home screen to check:
- ✅ Number of movies loaded
- ✅ Data source (CSV or Sample)
- ✅ Database health
- 🔄 Reload database option

## 🚀 Quick Actions

### Option 1: Start Using Sample Data (Fastest)
The app comes with 20 high-quality sample movies. Just start using it!
- Browse movies on the Home screen
- Try the AI chatbot
- Start swiping!

### Option 2: Load Your Full TMDB Dataset
Follow these steps to load your comprehensive movie data:

1. **Prepare Your CSV Files**
   - You need: `movies_metadata.csv`, `credits.csv`, `keywords.csv`

2. **Upload the Data**
   - Open `/supabase/functions/server/csv_data.tsx`
   - Copy and paste each CSV file's content into the corresponding variable
   - See `DATA_UPLOAD_INSTRUCTIONS.md` for detailed steps

3. **Reload the Database**
   - Click the Database icon in the top-right
   - Click "Reload Database"
   - Wait for the data to load (may take 10-30 seconds)

## 🎯 Features

### Enhanced with Your Data
- 🎭 **2000+ Movies** - Automatically curated from your dataset
- 🎬 **Comprehensive Details** - Cast, crew, budget, revenue, runtime
- 🔍 **Smart Search** - Find movies by title, actor, director, genre, or keyword
- 🤖 **AI Recommendations** - Advanced mood-based and content-based filtering
- 📊 **Quality Filtering** - Only includes well-rated, popular movies
- 🚫 **Auto-Exclusion** - Removes adult content and low-quality entries

### Discovery Features
- **Home Screen**: Browse by genre categories
- **Chatbot**: Natural language movie discovery
  - "Show me action movies with Tom Cruise"
  - "I want something funny and romantic"
  - "Recommend a thriller directed by Christopher Nolan"
- **Swipe Mode**: Tinder-style movie discovery
- **My Lists**: Manage watchlist and watched movies

## 🎨 What's New

### For Website Users
- ✅ Responsive desktop layout with sidebar navigation
- ✅ Proper spacing and typography for large screens
- ✅ Multi-column grid layouts for movie displays
- ✅ Optimized for both mobile and desktop experiences

### Database Enhancements
- ✅ CSV data loader with automatic parsing
- ✅ Advanced recommendation algorithm
- ✅ Score-based search with relevance ranking
- ✅ Support for mood-based queries
- ✅ Time period and quality filters

## 📝 Example Queries to Try

Once your data is loaded, try these in the chatbot:

**By Mood:**
- "I need something uplifting"
- "Show me intense thrillers"
- "Something to make me cry"

**By Genre:**
- "Best sci-fi movies"
- "Funny romantic comedies"
- "Epic fantasy adventures"

**By People:**
- "Movies with Leonardo DiCaprio"
- "Films directed by Steven Spielberg"
- "Anything with Meryl Streep"

**By Era:**
- "Classic 90s movies"
- "Recent blockbusters"
- "Old action films"

**By Characteristics:**
- "Short movies under 2 hours"
- "Epic long films"
- "Big budget action movies"
- "Critically acclaimed dramas"

## 🔧 Advanced Options

### Database Management
- **Check Status**: Click the Database icon
- **Force Reload**: Use the "Reload Database" button
- **API Access**: Visit `/make-server-69cdc15f/init` endpoint

### Customization
- Adjust the number of movies in `movie_data_loader.tsx` (line 156)
- Modify rating thresholds (currently 5.0+)
- Change popularity filters
- Customize poster fallback images

## 📚 Documentation

- `DATA_UPLOAD_INSTRUCTIONS.md` - Detailed CSV upload guide
- `Attributions.md` - Credits and attributions
- `/supabase/functions/server/movie_data_loader.tsx` - Data processing logic
- `/supabase/functions/server/index.tsx` - API endpoints

## 🐛 Troubleshooting

**No movies showing?**
- Check the Database Status modal
- Try reloading the database
- Check browser console for errors

**Slow loading?**
- Reduce CSV to first 10,000 rows
- Use `links_small.csv` for a smaller dataset
- Clear browser cache and reload

**Search not working?**
- Ensure database is initialized
- Check that movies have been loaded
- Try simpler search terms

## 💡 Pro Tips

1. **Better Recommendations**: The more specific your query, the better the results
2. **Mark Watched**: Add movies to "Already Watched" to exclude them from future recommendations
3. **Desktop Experience**: Use on desktop for the full sidebar navigation experience
4. **Keyboard Navigation**: Use arrow keys to navigate carousels (on desktop)

## 🎉 Ready to Start!

1. Open the app
2. Click the Database icon to check status
3. (Optional) Upload your CSV data and reload
4. Start discovering movies!

Enjoy CineSwipe! 🍿🎬
