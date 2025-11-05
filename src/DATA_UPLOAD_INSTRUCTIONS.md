# CineSwipe Movie Data Upload Instructions

Your CineSwipe app is now configured to use your comprehensive TMDB movie dataset! Follow these steps to upload your CSV data.

## Overview

The app now includes an advanced movie data loader that can parse your CSV files:
- `movies_metadata.csv` - Main movie information
- `credits.csv` - Cast and crew data
- `keywords.csv` - Movie keywords for better recommendations

## How to Upload Your CSV Data

### Step 1: Prepare Your CSV Files

Make sure you have these three files ready:
1. `movies_metadata.csv`
2. `credits.csv`
3. `keywords.csv`

### Step 2: Upload the CSV Content

Open the file `/supabase/functions/server/csv_data.tsx` and replace the empty strings with your CSV data:

1. Open `movies_metadata.csv` in a text editor
2. Copy ALL the content (including headers)
3. Paste it between the backticks for `MOVIES_METADATA_CSV`

4. Open `credits.csv` in a text editor
5. Copy ALL the content (including headers)
6. Paste it between the backticks for `CREDITS_CSV`

7. Open `keywords.csv` in a text editor
8. Copy ALL the content (including headers)
9. Paste it between the backticks for `KEYWORDS_CSV`

**Example:**
```typescript
export const MOVIES_METADATA_CSV = `adult,belongs_to_collection,budget,genres,homepage,id,imdb_id,original_language,original_title,overview,popularity,poster_path,production_companies,production_countries,release_date,revenue,runtime,spoken_languages,status,tagline,title,video,vote_average,vote_count
False,{'id': 10194, 'name': 'Toy Story Collection', 'poster_path': '/7G9915LfUQ2lVfwMEEhDsn3kT4B.jpg', 'backdrop_path': '/9FBwqcd9IRruEDUrTdcaafOMKUq.jpg'},30000000,[{'id': 16, 'name': 'Animation'}, {'id': 35, 'name': 'Comedy'}, {'id': 10751, 'name': 'Family'}],http://toystory.disney.com/toy-story,862,tt0114709,en,Toy Story,Led by Woody, Andy's toys live happily in his room until Andy's birthday brings Buzz Lightyear onto the scene. Afraid of losing his place in Andy's heart, Woody plots against Buzz. But when circumstances separate Buzz and Woody from their owner, the duo eventually learns to put aside their differences.,21.946943,/rhIRbceoE9lR4veEXuwCC2wARtG.jpg,[{'name': 'Pixar Animation Studios', 'id': 3}],[{'iso_3166_1': 'US', 'name': 'United States of America'}],1995-10-30,373554033.0,81.0,[{'iso_639_1': 'en', 'name': 'English'}],Released,,Toy Story,False,7.7,5415`;

### Step 3: Important Notes

⚠️ **File Size Warning:** CSV files can be very large. If your CSV files are too big to paste directly:
- Consider using only the first 10,000-15,000 rows
- Or use the `links_small.csv` and filter the metadata to match those movie IDs

⚠️ **Special Characters:** 
- Make sure to escape any backticks (\`) in your CSV data with `\``
- The CSV content should be pasted exactly as-is with all quotes and commas

### Step 4: Initialize the Database

After uploading the CSV data:

1. The app will automatically load the data on first run
2. Or visit: `https://[your-project-id].supabase.co/functions/v1/make-server-69cdc15f/init`
3. To force reload: `https://[your-project-id].supabase.co/functions/v1/make-server-69cdc15f/init?force=true`

## What Happens During Loading

The data loader will:
1. ✅ Parse all movies from `movies_metadata.csv`
2. ✅ Add cast and crew from `credits.csv`
3. ✅ Add keywords from `keywords.csv`
4. ✅ Filter out:
   - Adult content
   - Movies with less than 10 votes
   - Movies with missing essential data
   - Low-rated movies (below 5.0)
5. ✅ Keep the top 2000 highest-rated, most popular movies
6. ✅ Build proper poster URLs from TMDB

## Features Enabled by Your Data

With your comprehensive dataset, the app now supports:

### Enhanced Recommendations
- Better cast and director matching
- More accurate genre filtering
- Keyword-based discovery
- Budget and revenue filtering
- Runtime preferences
- Language filtering

### Improved Search
- Search by movie title, cast, director, genre, keywords, or year
- Relevance-based ranking
- Better fuzzy matching

### Richer Movie Details
- Budget and revenue information
- Runtime
- Taglines
- Popularity scores
- IMDB IDs for linking
- Original language

## Troubleshooting

**Problem:** "Database initialized with sample data" appears
- **Solution:** Your CSV data might be empty. Check that you've pasted the content correctly.

**Problem:** "Failed to initialize database"
- **Solution:** The CSV might have formatting issues. Try with a smaller subset first.

**Problem:** Loading is very slow
- **Solution:** Reduce the number of movies by trimming the CSV to the first 10,000 rows.

## Alternative: Smaller Dataset

If the full dataset is too large, you can:
1. Use `links_small.csv` (9,000 movies) instead of `links.csv` (45,000 movies)
2. Filter your CSV files to only include movies from `links_small.csv`
3. This will give you a more manageable dataset while still having plenty of variety

## Next Steps

Once your data is loaded:
1. Browse movies on the Home screen
2. Use the AI chatbot to discover movies by mood, genre, actors, or directors
3. Swipe through personalized recommendations
4. Manage your watchlist and watched movies

Enjoy your enhanced CineSwipe experience! 🎬🍿
