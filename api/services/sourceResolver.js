import { watchmodeProvider } from '../providers/watchmodeProvider.js';
import { hdrezkaProvider } from '../providers/hdrezkaProvider.js';
export function resolveSources(country = 'PL') { return [{ provider: 'watchmode', type: 'external', url: null, country, available: watchmodeProvider.available }, { provider: 'hdrezka', type: 'external', url: null, country, available: hdrezkaProvider.available }]; }
