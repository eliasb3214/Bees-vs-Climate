import express from 'express';
import { bees } from './routes/bees.mjs';
import { climate } from './routes/climate.mjs';

const app = express();
app.use(express.json());
app.use(express.static('../client/dist'));
app.use('/api/bee-population', bees);
app.use('/api/climate-summary', climate);

app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

export default app;