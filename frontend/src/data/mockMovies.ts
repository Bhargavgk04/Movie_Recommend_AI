import { Movie } from '@/types/movie';

// Mock data for development/demo until backend is connected
export const mockMovies: Movie[] = [
  {
    _id: '1',
    tmdb_id: 550,
    movie_name: 'Fight Club',
    original_title: 'Fight Club',
    year: 1999,
    release_date: '1999-10-15',
    genre_ids: [18, 53],
    overview: 'A depressed man suffering from insomnia meets a strange soap salesman named Tyler Durden and soon finds himself living in his squalid house after his perfect apartment is destroyed.',
    rating: 8.4,
    vote_count: 26280,
    popularity: 73.432,
    poster_url: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    poster_url_hd: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    backdrop_url: '/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '2',
    tmdb_id: 278,
    movie_name: 'The Shawshank Redemption',
    original_title: 'The Shawshank Redemption',
    year: 1994,
    release_date: '1994-09-23',
    genre_ids: [18, 80],
    overview: 'Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison.',
    rating: 8.7,
    vote_count: 24000,
    popularity: 83.204,
    poster_url: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
    poster_url_hd: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
    backdrop_url: '/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '3',
    tmdb_id: 238,
    movie_name: 'The Godfather',
    original_title: 'The Godfather',
    year: 1972,
    release_date: '1972-03-14',
    genre_ids: [18, 80],
    overview: 'Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family.',
    rating: 8.7,
    vote_count: 18200,
    popularity: 91.107,
    poster_url: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
    poster_url_hd: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
    backdrop_url: '/tmU7GeKVybMWFButWEGl2M4GeiP.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '4',
    tmdb_id: 155,
    movie_name: 'The Dark Knight',
    original_title: 'The Dark Knight',
    year: 2008,
    release_date: '2008-07-18',
    genre_ids: [28, 80, 18],
    overview: 'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations.',
    rating: 8.5,
    vote_count: 30300,
    popularity: 123.167,
    poster_url: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    poster_url_hd: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop_url: '/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '5',
    tmdb_id: 680,
    movie_name: 'Pulp Fiction',
    original_title: 'Pulp Fiction',
    year: 1994,
    release_date: '1994-09-10',
    genre_ids: [53, 80],
    overview: 'A burger-loving hit man, his philosophical partner, a drug-addled gangster\'s moll and a washed-up boxer converge in this sprawling, comedic crime caper.',
    rating: 8.5,
    vote_count: 25400,
    popularity: 71.136,
    poster_url: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
    poster_url_hd: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
    backdrop_url: '/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '6',
    tmdb_id: 603,
    movie_name: 'The Matrix',
    original_title: 'The Matrix',
    year: 1999,
    release_date: '1999-03-30',
    genre_ids: [28, 878],
    overview: 'Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.',
    rating: 8.2,
    vote_count: 23500,
    popularity: 79.357,
    poster_url: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    poster_url_hd: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    backdrop_url: '/l4QHerTSbKT4wikZ5fuSnoUJxBq.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '7',
    tmdb_id: 13,
    movie_name: 'Forrest Gump',
    original_title: 'Forrest Gump',
    year: 1994,
    release_date: '1994-06-23',
    genre_ids: [35, 18, 10749],
    overview: 'A man with a low IQ has accomplished great things in his life and been present during significant historic events—in each case, far exceeding what anyone imagined he could do.',
    rating: 8.5,
    vote_count: 25100,
    popularity: 68.721,
    poster_url: '/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
    poster_url_hd: '/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
    backdrop_url: '/3h1JZGDhZ8nzxdgvkxha0qBqi05.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '8',
    tmdb_id: 27205,
    movie_name: 'Inception',
    original_title: 'Inception',
    year: 2010,
    release_date: '2010-07-15',
    genre_ids: [28, 878, 12],
    overview: 'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible.',
    rating: 8.4,
    vote_count: 34200,
    popularity: 98.654,
    poster_url: '/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg',
    poster_url_hd: '/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg',
    backdrop_url: '/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '9',
    tmdb_id: 157336,
    movie_name: 'Interstellar',
    original_title: 'Interstellar',
    year: 2014,
    release_date: '2014-11-05',
    genre_ids: [12, 18, 878],
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    rating: 8.4,
    vote_count: 32800,
    popularity: 107.318,
    poster_url: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    poster_url_hd: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop_url: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '10',
    tmdb_id: 497,
    movie_name: 'The Green Mile',
    original_title: 'The Green Mile',
    year: 1999,
    release_date: '1999-12-10',
    genre_ids: [14, 18, 80],
    overview: 'A supernatural tale set on death row in a Southern prison, where gentle giant John Coffey possesses the mysterious power to heal people\'s ailments.',
    rating: 8.5,
    vote_count: 15900,
    popularity: 55.237,
    poster_url: '/velWPhVMQeQKcxggNEU8YmIo52R.jpg',
    poster_url_hd: '/velWPhVMQeQKcxggNEU8YmIo52R.jpg',
    backdrop_url: '/l6hQWH9eDksNJNiXWYRkWqikOdu.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '11',
    tmdb_id: 122,
    movie_name: 'The Lord of the Rings: The Return of the King',
    original_title: 'The Lord of the Rings: The Return of the King',
    year: 2003,
    release_date: '2003-12-01',
    genre_ids: [12, 14, 28],
    overview: 'Aragorn is revealed as the heir to the ancient kings as he, Gandalf and the other members of the broken fellowship struggle to save Gondor from Sauron\'s forces.',
    rating: 8.5,
    vote_count: 22100,
    popularity: 94.285,
    poster_url: '/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
    poster_url_hd: '/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
    backdrop_url: '/pm0RiwNpSja8gR0BTWpxo5a9Bbl.jpg',
    adult: false,
    original_language: 'en',
  },
  {
    _id: '12',
    tmdb_id: 769,
    movie_name: 'GoodFellas',
    original_title: 'GoodFellas',
    year: 1990,
    release_date: '1990-09-12',
    genre_ids: [18, 80],
    overview: 'The true story of Henry Hill, a half-Irish, half-Sicilian Brooklyn kid who is adopted by neighborhood gangsters at an early age and grows up to be a mobster.',
    rating: 8.5,
    vote_count: 11800,
    popularity: 48.527,
    poster_url: '/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg',
    poster_url_hd: '/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg',
    backdrop_url: '/sw7mordbZxgITU877yTpZCud90M.jpg',
    adult: false,
    original_language: 'en',
  },
];

// Get mock trending movies
export function getMockTrendingMovies(): Movie[] {
  return [...mockMovies].sort((a, b) => b.popularity - a.popularity);
}

// Get mock movies by genre
export function getMockMoviesByGenre(genreId: number): Movie[] {
  return mockMovies.filter((m) => m.genre_ids.includes(genreId));
}

// Get mock random movies
export function getMockRandomMovies(count: number): Movie[] {
  const shuffled = [...mockMovies].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Get mock movie by ID
export function getMockMovieById(id: string): Movie | undefined {
  return mockMovies.find((m) => m._id === id);
}

// Get mock recommendations (similar genre movies)
export function getMockRecommendations(movie: Movie, count: number = 6): Movie[] {
  return mockMovies
    .filter((m) => m._id !== movie._id && m.genre_ids.some((g) => movie.genre_ids.includes(g)))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, count);
}

// Search mock movies
export function searchMockMovies(query: string): Movie[] {
  const q = query.toLowerCase();
  return mockMovies.filter(
    (m) =>
      m.movie_name.toLowerCase().includes(q) ||
      m.original_title.toLowerCase().includes(q) ||
      m.overview.toLowerCase().includes(q)
  );
}
