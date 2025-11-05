import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';
import { loadMovieDatabase, type Movie } from './movie_data_loader.tsx';
import { MOVIES_METADATA_CSV, CREDITS_CSV, KEYWORDS_CSV } from './csv_data.tsx';
import { validateAllCSVs, printValidationReport } from './csv_validator.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Sample movie database (simulating CSV data)
const SAMPLE_MOVIES = [
  {
    id: 1,
    title: "The Shawshank Redemption",
    year: 1994,
    genres: ["Drama", "Crime"],
    cast: ["Tim Robbins", "Morgan Freeman"],
    director: "Frank Darabont",
    plot: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    poster: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    voteAverage: 8.7,
    budget: 25000000,
    revenue: 28341469,
    keywords: ["prison", "friendship", "redemption", "hope"]
  },
  {
    id: 2,
    title: "The Godfather",
    year: 1972,
    genres: ["Drama", "Crime"],
    cast: ["Marlon Brando", "Al Pacino", "James Caan"],
    director: "Francis Ford Coppola",
    plot: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
    poster: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    voteAverage: 8.7,
    budget: 6000000,
    revenue: 246120974,
    keywords: ["mafia", "family", "crime", "power", "corruption"]
  },
  {
    id: 3,
    title: "Inception",
    year: 2010,
    genres: ["Action", "Science Fiction", "Thriller"],
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Ellen Page"],
    director: "Christopher Nolan",
    plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea.",
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    voteAverage: 8.4,
    budget: 160000000,
    revenue: 825532764,
    keywords: ["dream", "heist", "mind-bending", "reality", "action"]
  },
  {
    id: 4,
    title: "The Dark Knight",
    year: 2008,
    genres: ["Action", "Crime", "Drama", "Thriller"],
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    director: "Christopher Nolan",
    plot: "When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest tests to fight injustice.",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    voteAverage: 8.5,
    budget: 185000000,
    revenue: 1004558444,
    keywords: ["superhero", "batman", "joker", "crime", "dark"]
  },
  {
    id: 5,
    title: "Pulp Fiction",
    year: 1994,
    genres: ["Crime", "Drama"],
    cast: ["John Travolta", "Samuel L. Jackson", "Uma Thurman"],
    director: "Quentin Tarantino",
    plot: "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
    poster: "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    voteAverage: 8.5,
    budget: 8000000,
    revenue: 213928762,
    keywords: ["crime", "hitman", "violence", "non-linear", "dark comedy"]
  },
  {
    id: 6,
    title: "Forrest Gump",
    year: 1994,
    genres: ["Comedy", "Drama", "Romance"],
    cast: ["Tom Hanks", "Robin Wright", "Gary Sinise"],
    director: "Robert Zemeckis",
    plot: "The presidencies of Kennedy and Johnson unfold through the perspective of an Alabama man with an IQ of 75.",
    poster: "https://image.tmdb.org/t/p/w500/saHP97rTPS5eLmrLQEcANmKrsFl.jpg",
    voteAverage: 8.5,
    budget: 55000000,
    revenue: 677387716,
    keywords: ["inspiring", "heartwarming", "life", "journey", "love"]
  },
  {
    id: 7,
    title: "The Matrix",
    year: 1999,
    genres: ["Action", "Science Fiction"],
    cast: ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"],
    director: "Lana Wachowski",
    plot: "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
    poster: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    voteAverage: 8.2,
    budget: 63000000,
    revenue: 463517383,
    keywords: ["virtual reality", "hacker", "action", "philosophy", "sci-fi"]
  },
  {
    id: 8,
    title: "Goodfellas",
    year: 1990,
    genres: ["Drama", "Crime"],
    cast: ["Robert De Niro", "Ray Liotta", "Joe Pesci"],
    director: "Martin Scorsese",
    plot: "The story of Henry Hill and his life in the mob, covering his relationship with his wife and his partners in the mob.",
    poster: "https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg",
    voteAverage: 8.5,
    budget: 25000000,
    revenue: 46836394,
    keywords: ["mafia", "crime", "gangster", "true story", "violence"]
  },
  {
    id: 9,
    title: "Interstellar",
    year: 2014,
    genres: ["Adventure", "Drama", "Science Fiction"],
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    director: "Christopher Nolan",
    plot: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    voteAverage: 8.4,
    budget: 165000000,
    revenue: 675120017,
    keywords: ["space", "time", "father-daughter", "survival", "science"]
  },
  {
    id: 10,
    title: "The Silence of the Lambs",
    year: 1991,
    genres: ["Crime", "Drama", "Thriller"],
    cast: ["Jodie Foster", "Anthony Hopkins", "Scott Glenn"],
    director: "Jonathan Demme",
    plot: "A young FBI cadet must receive the help of an incarcerated cannibal killer to catch another serial killer.",
    poster: "https://image.tmdb.org/t/p/w500/uS9m8OBk1A8eM9I042bx8XXpqAq.jpg",
    voteAverage: 8.3,
    budget: 19000000,
    revenue: 272742922,
    keywords: ["serial killer", "fbi", "psychological", "thriller", "suspense"]
  },
  {
    id: 11,
    title: "La La Land",
    year: 2016,
    genres: ["Comedy", "Drama", "Romance", "Music"],
    cast: ["Ryan Gosling", "Emma Stone"],
    director: "Damien Chazelle",
    plot: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations.",
    poster: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    voteAverage: 8.0,
    budget: 30000000,
    revenue: 446092357,
    keywords: ["romance", "musical", "dreams", "love", "bittersweet"]
  },
  {
    id: 12,
    title: "Parasite",
    year: 2019,
    genres: ["Comedy", "Thriller", "Drama"],
    cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    director: "Bong Joon-ho",
    plot: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    voteAverage: 8.5,
    budget: 11400000,
    revenue: 257591186,
    keywords: ["class", "social commentary", "dark comedy", "thriller", "korean"]
  },
  {
    id: 13,
    title: "Spirited Away",
    year: 2001,
    genres: ["Animation", "Family", "Fantasy"],
    cast: ["Rumi Hiiragi", "Miyu Irino"],
    director: "Hayao Miyazaki",
    plot: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.",
    poster: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    voteAverage: 8.6,
    budget: 19000000,
    revenue: 347705585,
    keywords: ["anime", "fantasy", "magical", "adventure", "family"]
  },
  {
    id: 14,
    title: "Avengers: Endgame",
    year: 2019,
    genres: ["Adventure", "Science Fiction", "Action"],
    cast: ["Robert Downey Jr.", "Chris Evans", "Scarlett Johansson"],
    director: "Anthony Russo",
    plot: "After the devastating events of Infinity War, the Avengers assemble once more to reverse Thanos' actions.",
    poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
    voteAverage: 8.3,
    budget: 356000000,
    revenue: 2797800564,
    keywords: ["superhero", "marvel", "epic", "time travel", "action"]
  },
  {
    id: 15,
    title: "Coco",
    year: 2017,
    genres: ["Animation", "Family", "Fantasy", "Music"],
    cast: ["Anthony Gonzalez", "Gael García Bernal"],
    director: "Lee Unkrich",
    plot: "Aspiring musician Miguel confronts his family's ancestral ban on music as he enters the Land of the Dead.",
    poster: "https://image.tmdb.org/t/p/w500/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg",
    voteAverage: 8.4,
    budget: 175000000,
    revenue: 807082196,
    keywords: ["family", "music", "death", "mexican culture", "heartwarming"]
  },
  {
    id: 16,
    title: "Whiplash",
    year: 2014,
    genres: ["Drama", "Music"],
    cast: ["Miles Teller", "J.K. Simmons"],
    director: "Damien Chazelle",
    plot: "A promising young drummer enrolls at a cutthroat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing.",
    poster: "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    voteAverage: 8.3,
    budget: 3300000,
    revenue: 48998469,
    keywords: ["music", "ambition", "intense", "drama", "teacher"]
  },
  {
    id: 17,
    title: "The Grand Budapest Hotel",
    year: 2014,
    genres: ["Comedy", "Drama"],
    cast: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan"],
    director: "Wes Anderson",
    plot: "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy.",
    poster: "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    voteAverage: 8.1,
    budget: 25000000,
    revenue: 172825250,
    keywords: ["whimsical", "comedy", "quirky", "stylish", "adventure"]
  },
  {
    id: 18,
    title: "Joker",
    year: 2019,
    genres: ["Crime", "Thriller", "Drama"],
    cast: ["Joaquin Phoenix", "Robert De Niro"],
    director: "Todd Phillips",
    plot: "In Gotham City, mentally troubled comedian Arthur Fleck embarks on a downward spiral of revolution and bloody crime.",
    poster: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
    voteAverage: 8.2,
    budget: 55000000,
    revenue: 1074251311,
    keywords: ["dark", "psychological", "villain", "society", "mental health"]
  },
  {
    id: 19,
    title: "Toy Story",
    year: 1995,
    genres: ["Animation", "Family", "Comedy"],
    cast: ["Tom Hanks", "Tim Allen"],
    director: "John Lasseter",
    plot: "A cowboy doll is profoundly threatened when a new spaceman figure supplants him as top toy in a boy's room.",
    poster: "https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg",
    voteAverage: 8.3,
    budget: 30000000,
    revenue: 373554033,
    keywords: ["toys", "friendship", "adventure", "family", "animation"]
  },
  {
    id: 20,
    title: "Gladiator",
    year: 2000,
    genres: ["Action", "Drama", "Adventure"],
    cast: ["Russell Crowe", "Joaquin Phoenix"],
    director: "Ridley Scott",
    plot: "A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.",
    poster: "https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg",
    voteAverage: 8.5,
    budget: 103000000,
    revenue: 460583960,
    keywords: ["revenge", "rome", "epic", "warrior", "action"]
  }
];

// Initialize movie database from CSV data
app.get('/make-server-69cdc15f/init', async (c) => {
  try {
    const forceReload = c.req.query('force') === 'true';
    const existing = await kv.get('movies_initialized');
    
    if (!existing || forceReload) {
      console.log('Loading movie database from CSV files...');
      
      // Check if CSV data is available
      if (!MOVIES_METADATA_CSV || MOVIES_METADATA_CSV.trim() === '') {
        console.log('CSV data not available, using sample movies');
        await kv.set('movies', SAMPLE_MOVIES);
        await kv.set('movies_initialized', 'true');
        return c.json({ 
          success: true, 
          message: 'Database initialized with sample data', 
          movieCount: SAMPLE_MOVIES.length,
          source: 'sample'
        });
      }
      
      // Validate CSV data
      const validation = validateAllCSVs(MOVIES_METADATA_CSV, CREDITS_CSV, KEYWORDS_CSV);
      printValidationReport(validation);
      
      if (!validation.allValid) {
        console.log('CSV validation failed, using sample movies');
        await kv.set('movies', SAMPLE_MOVIES);
        await kv.set('movies_initialized', 'true');
        return c.json({ 
          success: true, 
          message: 'CSV validation failed, using sample data', 
          movieCount: SAMPLE_MOVIES.length,
          source: 'sample',
          validation: {
            metadata: validation.metadata.errors,
            credits: validation.credits.errors,
            keywords: validation.keywords.errors
          }
        });
      }
      
      // Load movies from CSV data
      const movies = await loadMovieDatabase(
        MOVIES_METADATA_CSV,
        CREDITS_CSV,
        KEYWORDS_CSV
      );
      
      await kv.set('movies', movies);
      await kv.set('movies_initialized', 'true');
      console.log(`Movies database initialized successfully with ${movies.length} movies`);
      
      return c.json({ 
        success: true, 
        message: 'Database initialized from CSV data', 
        movieCount: movies.length,
        source: 'csv'
      });
    }
    
    const movies = await kv.get('movies') || SAMPLE_MOVIES;
    return c.json({ 
      success: true, 
      message: 'Database already initialized', 
      movieCount: movies.length 
    });
  } catch (error) {
    console.log(`Error initializing database: ${error}`);
    return c.json({ error: 'Failed to initialize database', details: String(error) }, 500);
  }
});

// Get all movies or filtered by category
app.get('/make-server-69cdc15f/movies', async (c) => {
  try {
    const category = c.req.query('category');
    const genre = c.req.query('genre');
    
    let movies = await kv.get('movies') || SAMPLE_MOVIES;
    
    if (genre) {
      movies = movies.filter((m: any) => m.genres.includes(genre));
    }
    
    return c.json({ movies });
  } catch (error) {
    console.log(`Error fetching movies: ${error}`);
    return c.json({ error: 'Failed to fetch movies', details: String(error) }, 500);
  }
});

// Parse chatbot query and return recommendations
app.post('/make-server-69cdc15f/recommend', async (c) => {
  try {
    const { query, userId } = await c.req.json();
    
    if (!query) {
      return c.json({ error: 'Query is required' }, 400);
    }
    
    console.log(`Processing recommendation query: "${query}" for user: ${userId}`);
    
    // Get all movies
    let movies = await kv.get('movies') || SAMPLE_MOVIES;
    
    // Get user's watched list to exclude
    const watchedList = await kv.get(`user:${userId}:watched`) || [];
    
    // Filter out already watched movies
    movies = movies.filter((m: any) => !watchedList.includes(m.id));
    
    // Simple NLP parsing - convert to lowercase for matching
    const queryLower = query.toLowerCase();
    
    // Score each movie based on relevance
    const scoredMovies = movies.map((movie: any) => {
      let score = 0;
      
      // Check genres (high weight)
      movie.genres.forEach((genre: string) => {
        if (queryLower.includes(genre.toLowerCase())) score += 15;
      });
      
      // Check cast (high weight)
      if (movie.cast && movie.cast.length > 0) {
        movie.cast.forEach((actor: string) => {
          if (queryLower.includes(actor.toLowerCase())) score += 20;
        });
      }
      
      // Check director (high weight)
      if (movie.director && queryLower.includes(movie.director.toLowerCase())) {
        score += 20;
      }
      
      // Check keywords (medium weight)
      if (movie.keywords && movie.keywords.length > 0) {
        movie.keywords.forEach((keyword: string) => {
          if (queryLower.includes(keyword.toLowerCase())) score += 10;
        });
      }
      
      // Check title (very high weight)
      if (movie.title && queryLower.includes(movie.title.toLowerCase())) {
        score += 30;
      }
      
      // Check tagline
      if (movie.tagline && queryLower.includes(movie.tagline.toLowerCase())) {
        score += 5;
      }
      
      // Check plot/overview (low weight but broad matching)
      if (movie.plot) {
        const plotWords = movie.plot.toLowerCase().split(/\s+/);
        const queryWords = queryLower.split(/\s+/);
        queryWords.forEach((word: string) => {
          if (word.length > 4 && plotWords.includes(word)) score += 3;
        });
      }
      
      // Enhanced mood-based and thematic keywords
      const moodMappings = {
        'action|exciting|intense|adrenaline|fast-paced': ['Action', 'Thriller', 'Adventure'],
        'sad|emotional|cry|heartbreaking|touching': ['Drama', 'Romance'],
        'funny|comedy|laugh|hilarious|humorous': ['Comedy'],
        'scary|horror|terrifying|creepy|spooky': ['Horror', 'Thriller'],
        'romantic|love|romance|relationship': ['Romance'],
        'animated|cartoon|kids|family': ['Animation', 'Family'],
        'sci-fi|science fiction|futuristic|space': ['Science Fiction'],
        'fantasy|magical|wizards|dragons': ['Fantasy'],
        'mystery|detective|investigation|whodunit': ['Mystery', 'Crime'],
        'war|military|soldier|battle': ['War'],
        'western|cowboy|frontier': ['Western'],
        'documentary|real|true story': ['Documentary'],
        'musical|music|singing|dance': ['Music'],
        'superhero|marvel|dc|comic': ['Action', 'Adventure', 'Science Fiction']
      };
      
      Object.entries(moodMappings).forEach(([pattern, genres]) => {
        const keywords = pattern.split('|');
        if (keywords.some(kw => queryLower.includes(kw))) {
          genres.forEach(genre => {
            if (movie.genres.includes(genre)) score += 12;
          });
        }
      });
      
      // Time period keywords
      if (queryLower.match(/old|classic|vintage|retro|90s|80s|70s/)) {
        if (movie.year && movie.year < 2000) score += 8;
      }
      if (queryLower.match(/new|recent|modern|latest|2020|2021|2022|2023|2024/)) {
        if (movie.year && movie.year >= 2015) score += 8;
      }
      
      // Quality indicators
      if (queryLower.match(/best|top|great|amazing|masterpiece|acclaimed/)) {
        if (movie.voteAverage >= 8.0) score += 10;
        else if (movie.voteAverage >= 7.5) score += 5;
      }
      
      // Budget/blockbuster indicators
      if (queryLower.match(/blockbuster|big budget|expensive|epic/)) {
        if (movie.budget && movie.budget > 100000000) score += 8;
      }
      
      // Runtime preferences
      if (queryLower.match(/short|quick|brief/)) {
        if (movie.runtime && movie.runtime < 100) score += 5;
      }
      if (queryLower.match(/long|epic|lengthy/)) {
        if (movie.runtime && movie.runtime > 150) score += 5;
      }
      
      // Boost score based on popularity and rating for better recommendations
      if (movie.popularity) {
        score += Math.log10(movie.popularity + 1) * 2;
      }
      if (movie.voteAverage >= 7.0) {
        score += (movie.voteAverage - 7.0) * 3;
      }
      
      return { ...movie, score };
    });
    
    // Sort by score and return top matches
    const recommendations = scoredMovies
      .filter((m: any) => m.score > 0)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 30); // Return top 30 recommendations
    
    // If no matches, return top-rated popular movies
    if (recommendations.length === 0) {
      const topMovies = movies
        .sort((a: any, b: any) => {
          const scoreA = (a.popularity || 0) * (a.voteAverage || 0);
          const scoreB = (b.popularity || 0) * (b.voteAverage || 0);
          return scoreB - scoreA;
        })
        .slice(0, 30);
      
      return c.json({ 
        recommendations: topMovies, 
        parsed: { query, matches: 0, fallback: true } 
      });
    }
    
    console.log(`Found ${recommendations.length} recommendations for query: "${query}"`);
    
    return c.json({ 
      recommendations, 
      parsed: { 
        query, 
        matches: recommendations.length 
      } 
    });
  } catch (error) {
    console.log(`Error processing recommendation query: ${error}`);
    return c.json({ error: 'Failed to process recommendation', details: String(error) }, 500);
  }
});

// Get user's lists
app.get('/make-server-69cdc15f/user/:userId/lists', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    const watchlist = await kv.get(`user:${userId}:watchlist`) || [];
    const watched = await kv.get(`user:${userId}:watched`) || [];
    
    const movies = await kv.get('movies') || SAMPLE_MOVIES;
    
    const watchlistMovies = movies.filter((m: any) => watchlist.includes(m.id));
    const watchedMovies = movies.filter((m: any) => watched.includes(m.id));
    
    return c.json({ watchlist: watchlistMovies, watched: watchedMovies });
  } catch (error) {
    console.log(`Error fetching user lists: ${error}`);
    return c.json({ error: 'Failed to fetch user lists', details: String(error) }, 500);
  }
});

// Add to watchlist
app.post('/make-server-69cdc15f/user/:userId/watchlist', async (c) => {
  try {
    const userId = c.req.param('userId');
    const { movieId } = await c.req.json();
    
    const watchlist = await kv.get(`user:${userId}:watchlist`) || [];
    
    if (!watchlist.includes(movieId)) {
      watchlist.push(movieId);
      await kv.set(`user:${userId}:watchlist`, watchlist);
      console.log(`Added movie ${movieId} to watchlist for user ${userId}`);
    }
    
    return c.json({ success: true, watchlist });
  } catch (error) {
    console.log(`Error adding to watchlist: ${error}`);
    return c.json({ error: 'Failed to add to watchlist', details: String(error) }, 500);
  }
});

// Remove from watchlist
app.delete('/make-server-69cdc15f/user/:userId/watchlist/:movieId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const movieId = parseInt(c.req.param('movieId'));
    
    let watchlist = await kv.get(`user:${userId}:watchlist`) || [];
    watchlist = watchlist.filter((id: number) => id !== movieId);
    
    await kv.set(`user:${userId}:watchlist`, watchlist);
    console.log(`Removed movie ${movieId} from watchlist for user ${userId}`);
    
    return c.json({ success: true, watchlist });
  } catch (error) {
    console.log(`Error removing from watchlist: ${error}`);
    return c.json({ error: 'Failed to remove from watchlist', details: String(error) }, 500);
  }
});

// Add to watched list
app.post('/make-server-69cdc15f/user/:userId/watched', async (c) => {
  try {
    const userId = c.req.param('userId');
    const { movieId } = await c.req.json();
    
    const watched = await kv.get(`user:${userId}:watched`) || [];
    
    if (!watched.includes(movieId)) {
      watched.push(movieId);
      await kv.set(`user:${userId}:watched`, watched);
      console.log(`Added movie ${movieId} to watched list for user ${userId}`);
    }
    
    return c.json({ success: true, watched });
  } catch (error) {
    console.log(`Error adding to watched list: ${error}`);
    return c.json({ error: 'Failed to add to watched list', details: String(error) }, 500);
  }
});

// Remove from watched list
app.delete('/make-server-69cdc15f/user/:userId/watched/:movieId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const movieId = parseInt(c.req.param('movieId'));
    
    let watched = await kv.get(`user:${userId}:watched`) || [];
    watched = watched.filter((id: number) => id !== movieId);
    
    await kv.set(`user:${userId}:watched`, watched);
    console.log(`Removed movie ${movieId} from watched list for user ${userId}`);
    
    return c.json({ success: true, watched });
  } catch (error) {
    console.log(`Error removing from watched list: ${error}`);
    return c.json({ error: 'Failed to remove from watched list', details: String(error) }, 500);
  }
});

// Search movies for "Already Watched" list
app.get('/make-server-69cdc15f/search', async (c) => {
  try {
    const searchQuery = c.req.query('q');
    
    if (!searchQuery) {
      return c.json({ results: [] });
    }
    
    const movies = await kv.get('movies') || SAMPLE_MOVIES;
    const queryLower = searchQuery.toLowerCase();
    
    // Score-based search for better relevance
    const scoredResults = movies.map((movie: any) => {
      let score = 0;
      
      // Title match (highest priority)
      if (movie.title.toLowerCase().includes(queryLower)) {
        score += 100;
        // Exact match bonus
        if (movie.title.toLowerCase() === queryLower) score += 100;
        // Starts with bonus
        if (movie.title.toLowerCase().startsWith(queryLower)) score += 50;
      }
      
      // Cast match
      if (movie.cast && movie.cast.length > 0) {
        movie.cast.forEach((actor: string) => {
          if (actor.toLowerCase().includes(queryLower)) score += 30;
        });
      }
      
      // Director match
      if (movie.director && movie.director.toLowerCase().includes(queryLower)) {
        score += 30;
      }
      
      // Genre match
      if (movie.genres && movie.genres.length > 0) {
        movie.genres.forEach((genre: string) => {
          if (genre.toLowerCase().includes(queryLower)) score += 20;
        });
      }
      
      // Keywords match
      if (movie.keywords && movie.keywords.length > 0) {
        movie.keywords.forEach((keyword: string) => {
          if (keyword.toLowerCase().includes(queryLower)) score += 10;
        });
      }
      
      // Year match
      if (queryLower.match(/\d{4}/) && movie.year) {
        const yearMatch = queryLower.match(/\d{4}/);
        if (yearMatch && parseInt(yearMatch[0]) === movie.year) score += 25;
      }
      
      return { ...movie, searchScore: score };
    }).filter((m: any) => m.searchScore > 0);
    
    // Sort by score and rating
    scoredResults.sort((a: any, b: any) => {
      if (a.searchScore !== b.searchScore) {
        return b.searchScore - a.searchScore;
      }
      return (b.voteAverage || 0) - (a.voteAverage || 0);
    });
    
    return c.json({ results: scoredResults.slice(0, 20) });
  } catch (error) {
    console.log(`Error searching movies: ${error}`);
    return c.json({ error: 'Failed to search movies', details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
