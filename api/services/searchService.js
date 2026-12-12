import { localizedTmdb, normalize } from '../providers/tmdbProvider.js';
export async function searchAll(query, page = 1, filter = 'all') {
 const endpoint = filter === 'movie' ? '/search/movie' : filter === 'tv' ? '/search/tv' : filter === 'person' ? '/search/person' : '/search/multi';
  const data = await localizedTmdb(endpoint, { query, page: Math.max(1, Number(page) || 1), include_adult: false });
 const results = (data.results || []).filter(item => filter === 'all' ? item.media_type !== 'person' : filter === 'person' ? item.media_type === 'person' : true).map(item => item.media_type === 'person' ? { id: item.id, tmdbId: item.id, mediaType: 'person', title: item.name, originalTitle: item.name, posterPath: item.profile_path, knownFor: (item.known_for || []).slice(0, 3).map(x => x.title || x.name) } : normalize(item, filter === 'all' ? item.media_type : filter));
 const seen = new Set(); const unique = results.filter(x => { const key = `tmdb:${x.tmdbId}`; if (seen.has(key)) return false; seen.add(key); return true; });
 return { page: data.page, totalPages: data.total_pages, totalResults: data.total_results, results: unique, providers: [{ name: 'tmdb', available: true }, { name: 'hdrezka', available: false }] };
}
