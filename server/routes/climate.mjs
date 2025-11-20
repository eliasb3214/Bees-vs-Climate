/**
 * @swagger
 * tags:
 *   name: Climate
 *   description: Climate measurement API
 */

import { db } from '../db/db.js';
import { processClimateData } from './utils.mjs';
import express from 'express';

export const climate = express.Router();

/**
 * Middleware: ensures correct collection is selected
 */
climate.use(async (req, res, next) => {
  await db.setCollection('climateData');
  next();
});

/**
 * @swagger
 * /api/climate:
 *   get:
 *     summary: Get climate data filtered by province, metric, or location
 *     tags: [Climate]
 *     parameters:
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter results by province
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: Filter results by location/station
 *       - in: query
 *         name: metric
 *         schema:
 *           type: string
 *         description: Comma-separated list of metrics to include (e.g. temp,precip)
 *     responses:
 *       200:
 *         description: Successfully returned climate data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *       400:
 *         description: Invalid query parameter or metric name
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/climate/metrics:
 *   get:
 *     summary: Get list of available top-level metric groups
 *     tags: [Climate]
 *     responses:
 *       200:
 *         description: List of metric names
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/climate/metrics/{topMetric}:
 *   get:
 *     summary: Get list of sub-metrics under a given top-level metric
 *     tags: [Climate]
 *     parameters:
 *       - in: path
 *         name: topMetric
 *         required: true
 *         schema:
 *           type: string
 *         description: A top-level metric name (e.g., temperature, precipitation)
 *     responses:
 *       200:
 *         description: List of available sub-metrics under the given group
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *       500:
 *         description: Server error
 */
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

/**
 * @swagger
 * /api/climate/locations:
 *   get:
 *     summary: Get list of unique climate station locations
 *     tags: [Climate]
 *     responses:
 *       200:
 *         description: List of locations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *       500:
 *         description: Server error
 */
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


/**
 * @swagger
 * /api/climate/averages:
 *   get:
 *     summary: Get list of averages for temperature and precipitation per province
 *     tags: [Climate]
 *     responses:
 *       200:
 *         description: List of averages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: double
 *       500:
 *         description: Server error
 */
climate.get('/averages', async (req, res) => {
  try {
    const climates = await db.find({});
    const processed = await processClimateData(climates);
    return res.json([...processed]);
  } catch(err) {
    res.status(500).json( {
      error: 'Failed to fetch averages',
      details: err.message
    });
  }
});