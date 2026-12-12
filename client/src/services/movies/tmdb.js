import {get} from '../api/client';
export const img=(path,size='w500')=>path?`https://image.tmdb.org/t/p/${size}${path}`:null;
export const trending=()=>get('/movies/trending');export const popular=()=>get('/movies/popular');export const topRated=()=>get('/movies/top-rated');export const upcoming=()=>get('/movies/upcoming');export const recent=()=>get('/movies/recent');export const popularTv=()=>get('/tv/popular');export const search=(q,page=1,type='all')=>get('/search',{q,page,type});export const titleDetails=(type,id)=>get(type==='movie'?`/movies/${id}`:`/tv/${id}`);
