import { db } from '../db/db.js';
import express from 'express';

export const climate = express.Router();

climate.use(async (req, res, next) => {
  await db.setCollection('climate');
  next();
});

climate.get('/', async (req, res) => {
  try {
    const allowed = ['province', 'metric'];
    const invalid = Object.keys(req.query).filter(q => !allowed.includes(q));
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameter(s)' });
    }

    const filter = {};
    if (req.query.province) {
      filter.province = req.query.province;
    }

    const projection = { _id: 0 };

    if (req.query.metric) {
      const metrics = req.query.metric.split(',').map(x => x.trim());
      const sample = await db.findOne({}, { projection: { _id: 0 } });
      if (!sample) return res.json([]);

      const keys = Object.keys(sample);

      for (const m of metrics) {
        if (!keys.includes(m)) {
          return res.status(400).json({ error: `Invalid metric: ${m}` });
        }
        projection[m] = 1;
      }

      // Always include location + province when filtering
      projection.location = 1;
      projection.province = 1;
    }

    const results = await db.find(filter, { projection });
    res.json(results);

  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch climate data', details: err.message });
  }
});