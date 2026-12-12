import express from 'express';
import cors from 'cors';
import { tmdb, localizedTmdb, normalize } from './providers/tmdbProvider.js';
import { searchAll } from './services/searchService.js';
import { resolveSources } from './services/sourceResolver.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'cinewave-api', tmdbConfigured: Boolean(process.env.TMDB_ACCESS_TOKEN || process.env.TMDB_API_KEY) }));
app.get('/api/search', async (req, res, next) => { if (typeof req.query.q !== 'string' || !req.query.q.trim()) return res.status(400).json({ error: 'A search query is required.' }); if (req.query.q.length > 120) return res.status(400).json({ error: 'Search query must be 120 characters or fewer.' }); try { res.json(await searchAll(req.query.q.trim(), req.query.page, req.query.type || 'all')); } catch (e) { next(e); } });
const list = (path, type) => async (_req, res, next) => { try { const d = await localizedTmdb(path); res.json({ ...d, results: (d.results || []).map(x => normalize(x, type)) }); } catch (e) { next(e); } };
app.get('/api/movies/trending', list('/trending/movie/week', 'movie')); app.get('/api/movies/popular', list('/movie/popular', 'movie')); app.get('/api/movies/top-rated', list('/movie/top_rated', 'movie')); app.get('/api/movies/upcoming', list('/movie/upcoming', 'movie')); app.get('/api/movies/recent', list('/movie/now_playing', 'movie')); app.get('/api/tv/popular', list('/tv/popular', 'tv'));
const details = type => async (req, res, next) => { if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'Invalid TMDB identifier.' }); try { const data = await localizedTmdb(`/${type}/${req.params.id}`, { append_to_response: 'videos,credits,images,external_ids,recommendations,similar,watch/providers' }); const externalIds=data.external_ids||{}; const videos=data.videos?.results||[]; res.json({ ...normalize(data, type), ...data, credits:data.credits||{cast:[],crew:[]}, videos, externalIds, recommendations:(data.recommendations?.results||[]).map(x=>normalize(x,type)), similar:(data.similar?.results||[]).map(x=>normalize(x,type)), watchProviders:data['watch/providers']?.results||{}, imdbId:externalIds.imdb_id||data.imdb_id||null }); } catch (e) { next(e); } };
app.get('/api/movies/:id', details('movie')); app.get('/api/tv/:id', details('tv'));
app.get('/api/movies/:id/credits', async (req,res,next)=>{try{res.json(await tmdb(`/movie/${req.params.id}/credits`))}catch(e){next(e)}}); app.get('/api/movies/:id/images', async (req,res,next)=>{try{res.json(await tmdb(`/movie/${req.params.id}/images`))}catch(e){next(e)}}); app.get('/api/movies/:id/recommendations', async (req,res,next)=>{try{res.json(await tmdb(`/movie/${req.params.id}/recommendations`))}catch(e){next(e)}}); app.get('/api/movies/:id/providers', async (req,res,next)=>{try{const d=await tmdb(`/movie/${req.params.id}/watch/providers`);res.json({...d,sources:resolveSources(req.query.country||'PL')})}catch(e){next(e)}});
app.get('/api/people/:id', async (req,res,next)=>{try{res.json(await tmdb(`/person/${req.params.id}`,{append_to_response:'combined_credits,external_ids'}))}catch(e){next(e)}});
app.use((err,_req,res,_next)=>res.status(err.status||500).json({error:err.message||'An unexpected server error occurred.'}));

export default app;
