import { db } from '../db/db.js';
import express from 'express';

export const bees = express.Router();

bees.use(async (req, res, next) => {
  await db.setCollection('bees');
  next();
});

bees.get('/', async (req, res) => {
  try {
    const allowed = ['year', 'province', 'bee_type'];
    const invalid = Object.keys(req.query).filter(query => !allowed.includes(query));
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameter(s)' });
    }
    const year = req.query.year;
    const province = req.query.province;
    const bee_type = req.query.bee_type;
    const filter = {};

    if (year) {
      if (Number.isNaN(parseInt(year))) {
        return res.status(400).json({ error: 'year must be a number' });
      }
      filter.year = year;
    }
    if (province) {
      filter.province = province;
    }
    if (bee_type) {
      filter.bee_type = bee_type;
    }
    const data = await db.find(filter, { projection: { _id: 0 } });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bees data', details: err.message });
  }
});
