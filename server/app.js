import express from 'express';
import { bees } from './routes/bees.mjs';
import { climate } from './routes/climate.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));
app.use('/api/bees', bees);
app.use('/api/climate-summary', climate);

app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

export default app;