import axios from 'axios';
import { config } from '../config/env.js';
import { cache } from '../services/cache.js';
const base = 'https://api.themoviedb.org/3';
export class TmdbError extends Error { constructor(message, status = 502) { super(message); this.status = status; } }
export async function tmdb(path, params = {}) {
  if (!config.tmdbToken && !config.tmdbApiKey) throw new TmdbError('TMDB is not configured. Add TMDB_ACCESS_TOKEN in your environment.', 503);
  const key = `${path}:${JSON.stringify(params)}`; const hit = cache.get(key); if (hit) return hit;
  try {
    let response;
    if (config.tmdbToken) {
      try { response = await axios.get(`${base}${path}`, { params: { language: 'ru-RU', ...params }, headers: { Authorization: `Bearer ${config.tmdbToken}`, Accept: 'application/json' }, timeout: 10000 }); }
      catch (error) { if (error.response?.status !== 401 || !config.tmdbApiKey) throw error; }
    }
    if (!response) response = await axios.get(`${base}${path}`, { params: { language: 'ru-RU', ...params, api_key: config.tmdbApiKey }, headers: { Accept: 'application/json' }, timeout: 10000 });
    cache.set(key, response.data); return response.data;
  } catch (error) { const status=error.response?.status; throw new TmdbError(status===404?'Title not found.':status===401?'TMDB rejected the API credentials. Check the key and Read Access Token.':'TMDB could not complete the request. Please try again.',status===404?404:status===401?502:502); }
}
export async function localizedTmdb(path, params = {}) {
  const localized = await tmdb(path, { ...params, language: 'ru-RU' });
  const hasMissingCopy = Array.isArray(localized.results) ? localized.results.some(item => !item.overview?.trim()) : !localized.overview?.trim();
  if (!hasMissingCopy) return localized;
  try {
    const english = await tmdb(path, { ...params, language: 'en-US' });
    const mergeCopy = (ru, en) => {
      const merged = { ...en, ...ru };
      for (const key of ['title', 'name', 'overview', 'tagline']) if (!ru?.[key]?.trim()) merged[key] = en?.[key] || ru?.[key] || '';
      return merged;
    };
    return localized.results && english.results
      ? { ...english, ...localized, results: localized.results.map((item, index) => mergeCopy(item, english.results.find(other => other.id === item.id) || english.results[index] || {})) }
      : mergeCopy(localized, english);
  } catch { return localized; }
}
export function normalize(item, mediaType = item.media_type || 'movie') { const title = item.title || item.name || item.original_title || item.original_name || 'Untitled'; return { id: item.id, tmdbId: item.id, mediaType, title, originalTitle: item.original_title || item.original_name || title, overview: item.overview || '', posterPath: item.poster_path || null, backdropPath: item.backdrop_path || null, releaseDate: item.release_date || item.first_air_date || null, year: (item.release_date || item.first_air_date || '').slice(0, 4), voteAverage: item.vote_average || null, voteCount: item.vote_count || 0, genreIds: item.genre_ids || [], imdbId: item.imdb_id || null }; }
