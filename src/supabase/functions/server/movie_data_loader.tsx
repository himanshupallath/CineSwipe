// Movie Data Loader - Parses CSV files and creates comprehensive movie database
// This module processes the TMDB movie dataset CSV files

export interface Movie {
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
  adult?: boolean;
  imdbId?: string;
}

// CSV Parser utility
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  
  return result;
}

// Parse JSON string safely
function safeJSONParse(str: string, fallback: any = null) {
  if (!str || str === 'null' || str === '[]' || str === '{}') return fallback;
  try {
    // Remove outer quotes if present
    const cleaned = str.replace(/^"(.*)"$/, '$1').replace(/""/g, '"');
    return JSON.parse(cleaned);
  } catch {
    return fallback;
  }
}

// Extract year from date string
function extractYear(dateStr: string): number {
  if (!dateStr) return 2000;
  const match = dateStr.match(/\d{4}/);
  return match ? parseInt(match[0]) : 2000;
}

// Parse genres from JSON
function parseGenres(genresStr: string): string[] {
  const parsed = safeJSONParse(genresStr, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((g: any) => g.name).filter(Boolean);
}

// Parse cast from credits JSON
function parseCast(creditsStr: string): string[] {
  const parsed = safeJSONParse(creditsStr, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((c: any) => c.order !== undefined && c.order < 10) // Top 10 billed actors
    .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
    .map((c: any) => c.name)
    .filter(Boolean)
    .slice(0, 8); // Limit to 8 actors
}

// Parse director from crew JSON
function parseDirector(creditsStr: string): string {
  const parsed = safeJSONParse(creditsStr, []);
  if (!Array.isArray(parsed)) return 'Unknown';
  const director = parsed.find((c: any) => c.job === 'Director');
  return director?.name || 'Unknown';
}

// Parse keywords from JSON
function parseKeywords(keywordsStr: string): string[] {
  const parsed = safeJSONParse(keywordsStr, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((k: any) => k.name).filter(Boolean).slice(0, 10);
}

// Build poster URL from poster_path
function buildPosterUrl(posterPath: string): string {
  if (!posterPath || posterPath === 'null') {
    return 'https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Poster';
  }
  const cleanPath = posterPath.replace(/^"(.*)"$/, '$1');
  return `https://image.tmdb.org/t/p/w500${cleanPath}`;
}

// Load and parse the movies_metadata.csv file
export async function loadMoviesMetadata(csvContent: string): Promise<Map<number, Partial<Movie>>> {
  const lines = csvContent.split('\n').filter(line => line.trim());
  const movies = new Map<number, Partial<Movie>>();
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    try {
      const fields = parseCSVLine(lines[i]);
      
      if (fields.length < 20) continue;
      
      const id = parseInt(fields[5]); // id column
      if (isNaN(id)) continue;
      
      const adult = fields[0]?.toLowerCase() === 'true';
      const budget = parseInt(fields[2]) || 0;
      const genres = parseGenres(fields[3]);
      const imdbId = fields[6]?.replace(/"/g, '');
      const originalLanguage = fields[7]?.replace(/"/g, '');
      const title = fields[20]?.replace(/^"(.*)"$/, '$1') || fields[8]?.replace(/^"(.*)"$/, '$1');
      const plot = fields[9]?.replace(/^"(.*)"$/, '$1') || '';
      const popularity = parseFloat(fields[10]) || 0;
      const posterPath = fields[11];
      const releaseDate = fields[14]?.replace(/"/g, '');
      const revenue = parseInt(fields[15]) || 0;
      const runtime = parseInt(fields[16]) || 0;
      const tagline = fields[19]?.replace(/^"(.*)"$/, '$1') || '';
      const voteAverage = parseFloat(fields[22]) || 0;
      const voteCount = parseInt(fields[23]) || 0;
      const year = extractYear(releaseDate);
      
      // Filter out adult content and invalid entries
      if (adult || !title || voteCount < 10) continue;
      
      movies.set(id, {
        id,
        title,
        year,
        genres: genres.length > 0 ? genres : ['Unknown'],
        plot: plot || 'No description available.',
        poster: buildPosterUrl(posterPath),
        voteAverage: Math.round(voteAverage * 10) / 10,
        budget: budget > 0 ? budget : undefined,
        revenue: revenue > 0 ? revenue : undefined,
        runtime: runtime > 0 ? runtime : undefined,
        tagline,
        popularity,
        originalLanguage,
        imdbId,
        cast: [],
        director: 'Unknown',
        keywords: []
      });
    } catch (error) {
      // Skip malformed lines
      continue;
    }
  }
  
  console.log(`Loaded ${movies.size} movies from metadata`);
  return movies;
}

// Load and parse the credits.csv file
export async function loadCredits(csvContent: string, movies: Map<number, Partial<Movie>>): Promise<void> {
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    try {
      const fields = parseCSVLine(lines[i]);
      
      if (fields.length < 3) continue;
      
      const id = parseInt(fields[2]); // movie_id column
      if (isNaN(id) || !movies.has(id)) continue;
      
      const movie = movies.get(id)!;
      
      // Parse cast
      movie.cast = parseCast(fields[0]);
      
      // Parse crew for director
      movie.director = parseDirector(fields[1]);
      
    } catch (error) {
      continue;
    }
  }
  
  console.log(`Loaded credits for movies`);
}

// Load and parse the keywords.csv file
export async function loadKeywords(csvContent: string, movies: Map<number, Partial<Movie>>): Promise<void> {
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    try {
      const fields = parseCSVLine(lines[i]);
      
      if (fields.length < 2) continue;
      
      const id = parseInt(fields[0]); // id column
      if (isNaN(id) || !movies.has(id)) continue;
      
      const movie = movies.get(id)!;
      movie.keywords = parseKeywords(fields[1]);
      
    } catch (error) {
      continue;
    }
  }
  
  console.log(`Loaded keywords for movies`);
}

// Convert partial movies to full Movie objects
export function finalizeMovies(movies: Map<number, Partial<Movie>>): Movie[] {
  const finalMovies: Movie[] = [];
  
  for (const [id, movie] of movies) {
    // Only include movies with sufficient data
    if (!movie.title || !movie.genres || movie.genres.length === 0) continue;
    if (!movie.cast || movie.cast.length === 0) continue;
    if (movie.voteAverage === undefined || movie.voteAverage < 5.0) continue; // Filter low-rated movies
    
    finalMovies.push({
      id: movie.id!,
      title: movie.title!,
      year: movie.year || 2000,
      genres: movie.genres!,
      cast: movie.cast!,
      director: movie.director || 'Unknown',
      plot: movie.plot || 'No description available.',
      poster: movie.poster || 'https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Poster',
      voteAverage: movie.voteAverage!,
      budget: movie.budget,
      revenue: movie.revenue,
      runtime: movie.runtime,
      keywords: movie.keywords || [],
      tagline: movie.tagline,
      popularity: movie.popularity,
      originalLanguage: movie.originalLanguage,
      adult: movie.adult,
      imdbId: movie.imdbId
    });
  }
  
  // Sort by popularity and rating
  finalMovies.sort((a, b) => {
    const scoreA = (a.popularity || 0) * a.voteAverage;
    const scoreB = (b.popularity || 0) * b.voteAverage;
    return scoreB - scoreA;
  });
  
  console.log(`Finalized ${finalMovies.length} high-quality movies`);
  
  // Return top 2000 movies to keep database manageable
  return finalMovies.slice(0, 2000);
}

// Main loader function
export async function loadMovieDatabase(
  metadataCSV: string,
  creditsCSV: string,
  keywordsCSV: string
): Promise<Movie[]> {
  console.log('Starting movie database load...');
  
  const movies = await loadMoviesMetadata(metadataCSV);
  await loadCredits(creditsCSV, movies);
  await loadKeywords(keywordsCSV, movies);
  
  const finalMovies = finalizeMovies(movies);
  
  console.log(`Movie database loaded successfully: ${finalMovies.length} movies`);
  return finalMovies;
}
