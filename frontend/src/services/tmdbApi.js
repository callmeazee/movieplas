import axios from 'axios';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || 'https://api.themoviedb.org/3';

if (!API_KEY) {
  console.warn('VITE_TMDB_API_KEY is missing. TMDB requests will fail until configured.');
}

const tmdb = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  params: {
    api_key: API_KEY
  }
});

const withFallback = (value, fallback = '') => value ?? fallback;

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

export const fetchHomeSections = async () => {
  const [trending, popularMovies, popularTV, popularPeople] = await Promise.all([
    tmdb.get('/trending/all/day'),
    tmdb.get('/movie/popular'),
    tmdb.get('/tv/popular'),
    tmdb.get('/person/popular')
  ]);

  return {
    trending: withFallback(trending.data.results, []),
    popularMovies: withFallback(popularMovies.data.results, []),
    popularTV: withFallback(popularTV.data.results, []),
    popularPeople: withFallback(popularPeople.data.results, [])
  };
};

export const fetchDiscover = async (mediaType = 'movie', page = 1, genre) => {
  const endpoint = mediaType === 'tv' ? '/discover/tv' : '/discover/movie';
  const params = { page };
  if (genre) params.with_genres = genre;

  const { data } = await tmdb.get(endpoint, { params });
  return data;
};

export const fetchGenres = async (mediaType = 'movie') => {
  const endpoint = mediaType === 'tv' ? '/genre/tv/list' : '/genre/movie/list';
  const { data } = await tmdb.get(endpoint);
  return withFallback(data.genres, []);
};

export const fetchMultiSearch = async (query, page = 1, signal) => {
  const { data } = await tmdb.get('/search/multi', {
    params: {
      query,
      page,
      include_adult: false
    },
    signal
  });

  return {
    ...data,
    results: withFallback(data.results, []).sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
  };
};

export const fetchDetails = async (mediaType, id) => {
  const endpoint = mediaType === 'tv' ? `/tv/${id}` : `/movie/${id}`;
  const { data } = await tmdb.get(endpoint);
  return data;
};

export const fetchCredits = async (mediaType, id) => {
  const endpoint = mediaType === 'tv' ? `/tv/${id}/credits` : `/movie/${id}/credits`;
  const { data } = await tmdb.get(endpoint);
  return withFallback(data.cast, []);
};

export const fetchVideos = async (mediaType, id) => {
  const endpoint = mediaType === 'tv' ? `/tv/${id}/videos` : `/movie/${id}/videos`;
  const { data } = await tmdb.get(endpoint);
  return withFallback(data.results, []);
};

export const fetchTrailerKey = async (mediaType, id) => {
  const videos = await fetchVideos(mediaType, id);
  const trailer = videos.find(
    (item) => item.site === 'YouTube' && item.type === 'Trailer' && item.official
  );

  const fallback = videos.find((item) => item.site === 'YouTube');
  return trailer?.key || fallback?.key || '';
};
