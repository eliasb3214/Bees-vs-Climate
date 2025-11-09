import { db } from '../db/db.js';
import express from 'express';

export const bees = express.Router();

bees.use(async (req, res, next) => {
  try{
    await db.setCollection('bees');
    next();
  } catch(err){
    res.status(500).json({ error: 'Database not ready', details: err.message });  
  }
});

bees.get('/', async (req, res) => {
  try {
    const allowed = ['year', 'province', 'metric'];
    const invalid = Object.keys(req.query).filter(query => !allowed.includes(query));
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameter(s)' });
    }
    const { year, province, metric } = req.query;
    const filter = {};

    if (year) {
      if (Number.isNaN(parseInt(year))) {
        return res.status(400).json({ error: 'year must be a number' });
      }
      const yearNumber = parseInt(year);
      if (year && (yearNumber < 1924 || yearNumber > 2024)) {
        return res.status(400).json({ error: 'Year must be an integer between 1924 and 2024' });
      }
      filter.year = yearNumber;
    }
    if (province) {
      const allowedProvinces = [
        'Canada',
        'Ontario',
        'Quebec', 
        'Alberta', 
        'British Columbia', 
        'Manitoba', 
        'Saskatchewan', 
        'Nova Scotia', 
        'New Brunswick', 
        'Newfoundland and Labrador', 
        'Prince Edward Island'
      ];

      if (province && !allowedProvinces.includes(province)) {
        return res.status(400).json({
          error: `Invalid province. Allowed: ${allowedProvinces.join(', ')}` }
        );
      }
      filter.province = province;
    }
    const projection = { _id: 0 };
    if (metric) {
      projection[metric] = 1;
      projection.province = 1;
      projection.year = 1;
    }
    const data = await db.find(filter, { projection });
    const sanitized = data.map(({ _id, ...rest }) => rest);  // eslint-disable-line no-unused-vars
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bees data', details: err.message });
  }
});

bees.get('/metrics', async (req, res) => {
  try {
    const sample = await db.findOne({}, { projection: { _id: 0, province: 0, year: 0 } });
    if (!sample) return res.json([]);
    const metrics = Object.keys(sample);
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch metrics', details: err.message });
  }
});

bees.get('/locations', async (req, res) => {
  try {
    const allDocs = await db.find({}, { projection: { _id: 0, province: 1 } });
    const provinces = [...new Set(allDocs.map(d => d.province))];
    res.json(provinces);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unique province list', details: err.message });
  }
});


