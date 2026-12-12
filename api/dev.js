import 'dotenv/config';
import app from './index.js';
const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`CineWave API listening on http://localhost:${port}`));
