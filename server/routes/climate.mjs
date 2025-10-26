import { db } from '../db/db.js';
import express from 'express';

export const climate = express.Router();

climate.use(async (req, res, next) => {
  await db.setCollection('climate');
  next();
});

climate.get('/', async (req, res) => {
  try {
    const province = req.query.province;
    const metric = req.query.metric;
    const filter = {};

    if (province) {
      filter.province = province;
    }
    let projection = { _id: 0, province: 1 };
    if (metric) {
      const fields = metric.split(',').map(s => s.trim());
      const sample = await db.findOne({}, { projection: { _id: 0, province: 0 } });
      const keys = sample ? Object.keys(sample) : [];
      for (const field of fields) {
        if (!keys.includes(field)) {
          return res.status(400).json({ error: 'Invalid metric(s)' });
        }
        projection[field] = 1;
      }
    }
    const data = await db.find(filter, { projection });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch climate data', details: err.message });
  }
});