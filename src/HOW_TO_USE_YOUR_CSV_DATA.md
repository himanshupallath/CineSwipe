# 📝 How to Use Your CSV Data - Step by Step

## 🎯 Goal
Replace the sample movie data with your comprehensive TMDB dataset.

---

## 📋 What You Need

You mentioned you have these CSV files:
- ✅ `movies_metadata.csv` - Main movie information
- ✅ `credits.csv` - Cast and crew data
- ✅ `keywords.csv` - Movie keywords

---

## 🚀 Step-by-Step Instructions

### Step 1: Open the CSV Data File

Navigate to:
```
/supabase/functions/server/csv_data.tsx
```

You'll see this:
```typescript
export const MOVIES_METADATA_CSV = ``;
export const CREDITS_CSV = ``;
export const KEYWORDS_CSV = ``;
```

### Step 2: Paste Your CSV Content

For each CSV file:

#### A. Movies Metadata
1. Open your `movies_metadata.csv` file in a text editor (Notepad, VS Code, etc.)
2. **Select ALL** content (Ctrl+A / Cmd+A)
3. **Copy** (Ctrl+C / Cmd+C)
4. Paste between the backticks:

```typescript
export const MOVIES_METADATA_CSV = `adult,belongs_to_collection,budget,genres,homepage,id,...
False,{'id': 10194, 'name': 'Toy Story Collection'},30000000,[{'id': 16, 'name': 'Animation'}],...
[... paste all your CSV data here ...]
`;
```

#### B. Credits
1. Open your `credits.csv` file
2. Copy all content
3. Paste between the backticks:

```typescript
export const CREDITS_CSV = `cast,crew,id
[{"cast_id": 14, "character": "Woody (voice)", "name": "Tom Hanks"}],...
[... paste all your CSV data here ...]
`;
```

#### C. Keywords
1. Open your `keywords.csv` file
2. Copy all content
3. Paste between the backticks:

```typescript
export const KEYWORDS_CSV = `id,keywords
862,[{"id": 931, "name": "jealousy"}, {"id": 4290, "name": "toy"}]
[... paste all your CSV data here ...]
`;
```

### Step 3: Save the File

**Important**: Make sure to save `/supabase/functions/server/csv_data.tsx`

### Step 4: Reload the Database

#### Option A: Using the UI
1. Open your CineSwipe app
2. Click the **🗄️ Database icon** in the top-right corner
3. Click **"Reload Database"** button
4. Wait 10-30 seconds
5. You should see: "Loaded X movies from csv"

#### Option B: Using the URL
Visit this URL in your browser:
```
https://[your-project-id].supabase.co/functions/v1/make-server-69cdc15f/init?force=true
```

---

## ⚠️ Important Notes

### File Size Warning
Your CSV files might be very large. If you have issues:

**Option 1: Use Fewer Movies**
- Open `movies_metadata.csv` in Excel or Google Sheets
- Keep only the first 10,000-15,000 rows
- Export as CSV
- Use this smaller file

**Option 2: Use links_small.csv**
- You mentioned having `links_small.csv` (9,000 movies)
- Filter your CSV files to only include movies from this file
- This gives you a manageable dataset

### Special Characters
- If your CSV has backticks (\`), escape them with \\\`
- The CSV should be pasted exactly as-is
- Don't modify quotes, commas, or brackets

### Memory Considerations
The system automatically:
- ✅ Filters adult content
- ✅ Removes movies with <10 votes
- ✅ Keeps only movies rated 5.0+
- ✅ Selects top 2000 movies by popularity × rating
- ✅ This keeps your app fast and focused on quality

---

## ✅ Verification

After reloading, verify it worked:

1. **Check the Database Status Modal**
   ```
   ✅ Database initialized from CSV data
   ✅ Movies loaded: 2000
   ✅ Source: csv
   ```

2. **Browse the Home Screen**
   - You should see many more movies
   - Carousels should have diverse content

3. **Try the Chatbot**
   - Search for specific actors/directors
   - Should find matches from your dataset

4. **Check the Console**
   - Open browser DevTools (F12)
   - Look for: "Loaded X movies from metadata"

---

## 🎨 What This Gives You

### Before (Sample Data)
- 20 sample movies
- Limited search results
- Basic recommendations

### After (Your CSV Data)
- 2000+ curated movies
- Comprehensive cast/crew info
- Rich keyword matching
- Budget & revenue data
- Runtime information
- TMDB poster images
- Much better recommendations!

---

## 🐛 Troubleshooting

### "Database initialized with sample data"
**Problem**: CSV data not recognized  
**Solution**: 
- Check that you pasted the CSV content between the backticks
- Verify the file was saved
- Try reloading with `?force=true`

### "CSV validation failed"
**Problem**: CSV format issues  
**Solution**:
- Check that CSV includes headers
- Verify all required columns exist
- Try with a smaller subset of data first

### Takes Too Long to Load
**Problem**: Dataset too large  
**Solution**:
- Reduce to 10,000 rows
- Use only `links_small.csv` movies
- Check browser console for progress

### No Movies After Reload
**Problem**: Data processing error  
**Solution**:
- Check browser console for errors
- Verify CSV format matches TMDB structure
- Try with just 100 rows to test

---

## 💡 Pro Tips

1. **Start Small**: Test with 1000 rows first, then scale up
2. **Check Format**: Make sure CSVs match TMDB structure
3. **Use UTF-8**: Ensure files are UTF-8 encoded
4. **Monitor Console**: Watch for loading progress messages
5. **Backup**: Keep a copy of your CSV files

---

## 📊 Expected Processing Time

| Dataset Size | Processing Time |
|-------------|----------------|
| 1,000 rows  | ~5 seconds     |
| 10,000 rows | ~15 seconds    |
| 45,000 rows | ~30 seconds    |

The system processes:
1. ✅ Parse metadata
2. ✅ Match credits
3. ✅ Add keywords
4. ✅ Filter quality
5. ✅ Sort by popularity
6. ✅ Store in database

---

## 🎉 Success!

Once complete, you'll have:
- ✅ 2000+ high-quality movies
- ✅ Full cast and crew information
- ✅ Comprehensive search capabilities
- ✅ Better AI recommendations
- ✅ Rich movie metadata

Enjoy your enhanced CineSwipe experience! 🍿

---

## 📞 Still Need Help?

1. Check `/DATA_UPLOAD_INSTRUCTIONS.md` for more details
2. See `/QUICK_START.md` for overview
3. Review `/CHANGELOG.md` for features
4. Inspect browser console for specific errors

Remember: **The app works great with sample data too!** You can always use your CSV data later.
