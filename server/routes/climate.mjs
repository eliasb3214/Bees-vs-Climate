import { db } from '../db/db.js';
import express from 'express';

export const climate = express.Router();

climate.use(async (req, res, next) => {
  await db.setCollection('climateData');
  next();
});

climate.get('/', async (req, res) => {
  try {
    const allowed = ['province', 'metric', 'location'];
    const invalid = Object.keys(req.query).filter(q => !allowed.includes(q));
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameter(s)' });
    }
    const filter = {};
    if (req.query.province) {
      filter.province = req.query.province;
    }
    if (req.query.location) {
      filter.location = req.query.location;
    }
    const projection = { _id: 0 };
    if (req.query.metric) {
      const metrics = req.query.metric.split(',').map(x => x.trim());
      const sample = await db.findOne({}, { projection: { _id: 0 } });
      if (!sample) return res.json([]);
      const keys = Object.keys(sample);
      for (const m of metrics) {
        if (!keys.includes(m)) {
          return res.status(400).json({ error: `Invalid metric(s)` });
        }
        projection[m] = 1;
      }
      projection.location = 1;
      projection.province = 1;
      projection.longitude = 1;
      projection.latitude = 1;
    }
    const results = await db.find(filter, { projection });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch climate data', details: err.message });
  }
});


climate.get('/metrics', async (req, res) => {
  try {
    const exclusionProjection = {
      _id: 0,
      location: 0,
      province: 0,
      LATITUDE: 0,
      LONGITUDE: 0
    };
    const sample = await db.findOne({}, { projection: exclusionProjection });
    if (!sample) {
      return res.json([]);
    }
    const topMetricKeys = Object.keys(sample);
    res.json(topMetricKeys);
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to fetch top-level metric list', 
      details: err.message 
    });
  }
});

climate.get('/metrics/:topMetric', async (req, res) => {
  try {
    const topMetric = req.params.topMetric;
    const projection = {
      _id: 0,
      [topMetric]: 1
    };
    const sample = await db.findOne({}, { projection: projection });
    if (!sample || !sample[topMetric]) {
      return res.json([]);
    }
    const subMetricObject = sample[topMetric];
    const subMetricKeys = Object.keys(subMetricObject);
    res.json(subMetricKeys);
  } catch (err) {
    res.status(500).json({ 
      error: `Failed to fetch sub-metric list for ${req.params.topMetric}`, 
      details: err.message 
    });
  }
});
climate.get('/locations', async (req, res) => {
  try {
    const docs = await db.collection.aggregate([
      { $group: { _id: '$location' } },
      { $project: { _id: 0, location: '$_id' } }
    ]).toArray();

    const locations = docs.map(d => d.location).filter(Boolean);

    return res.json(locations);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to fetch unique location list',
      details: err.message
    });
  }
});