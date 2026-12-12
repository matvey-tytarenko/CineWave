// No authorized metadata integration is configured; never scrape or fabricate results.
export const hdrezkaProvider = { name: 'hdrezka', available: false, search: async () => ({ available: false, results: [] }) };
