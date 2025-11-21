import express from 'express';
import { bees } from './routes/bees.mjs';
import { climate } from './routes/climate.mjs';
import { map } from './routes/map.mjs';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import compression from 'compression';
import { clearCache } from './routes/cache.js';

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Bee Data API',
      version: '1.0.0',
    },
  },
  apis: ['./routes/*.mjs'],
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(compression());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(express.static(path.join(__dirname, '../client/dist')));
app.use('/api/bees', bees);
app.use('/api/climate', climate);
app.use('/api/map', map);
app.delete('/api/cache', (req, res) => {
  clearCache();
  res.json({ message: 'All caches cleared' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

export default app;