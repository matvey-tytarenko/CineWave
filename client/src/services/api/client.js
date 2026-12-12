import axios from 'axios';
export const api=axios.create({baseURL:'/api',timeout:12000});
export async function get(path,params){const {data}=await api.get(path,{params});return data}
