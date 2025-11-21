/**
 * @swagger
 * tags:
 *   name: Bees
 *   description: Bee statistics API endpoints
 */

import { db } from '../db/db.js';
import express from 'express';
import { setCacheHeaders, setCache, getCacheKey, getFromCache } from './cache.js';

export const bees = express.Router();

/**
 * Middleware: ensures the "bees" collection is selected.
 */
bees.use(async (req, res, next) => {
  try{
    await db.setCollection('bees');
    next();
  } catch(err){
    res.status(500).json({ error: 'Database not ready', details: err.message });  
  }
});

/**
 * @swagger
 * /api/bees:
 *   get:
 *     summary: Get bee data filtered by year, province, or metric
 *     tags: [Bees]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           minimum: 1924
 *           maximum: 2024
 *         description: Filter results by year
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter results by province
 *       - in: query
 *         name: metric
 *         schema:
 *           type: string
 *         description: If provided, only return this metric (plus province & year)
 *     responses:
 *       200:
 *         description: Successfully returned filtered data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *       400:
 *         description: Invalid query parameter or validation error
 *       500:
 *         description: Server error
 */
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

    const cacheKey = getCacheKey('bees:list', { year, province, metric });
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    const projection = { _id: 0 };
    if (metric) {
      projection[metric] = 1;
      projection.province = 1;
      projection.year = 1;
    }
    const data = await db.find(filter, { projection });
    const sanitized = data.map(({ _id, ...rest }) => rest);  // eslint-disable-line no-unused-vars
    setCache(cacheKey, sanitized);
    setCacheHeaders(res);
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bees data', details: err.message });
  }
});

/**
 * @swagger
 * /api/bees/summary:
 *   get:
 *     summary: Get bee production summary by province
 *     description: Returns total honey production, average colonies, 
 *                  and average yield per colony for each province, filtered by year range.
 *     tags:
 *       - Bees
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: integer
 *           example: 2015
 *         required: true
 *         description: Start year for filtering the data.
 *       - in: query
 *         name: to
 *         schema:
 *           type: integer
 *           example: 2020
 *         required: true
 *         description: End year for filtering the data.
 *     responses:
 *       200:
 *         description: Summary data for provinces
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   province:
 *                     type: string
 *                     example: Ontario
 *                   totalHoneyProduction:
 *                     type: number
 *                     example: 12345.67
 *                   avgColonies:
 *                     type: number
 *                     example: 234.56
 *                   avgYieldPerColony:
 *                     type: number
 *                     example: 52.34
 *       500:
 *         description: Failed to compute bee metrics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Failed to compute bee metrics
 *                 details:
 *                   type: string
 *                   example: Error details message
 */
bees.get('/summary', async (req, res) => {
  try {
    const { from, to } = req.query;
    const fromYear = parseInt(from);
    const toYear = parseInt(to);

    const cacheKey = getCacheKey('bees:summary', { from: fromYear, to: toYear });
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    // fetch all rows
    const rows = await db.find({});

    // filter by year and remove canada
    const filteredRows = rows.filter(
      r =>
        Number.isFinite(r.year) &&
        r.year >= fromYear &&
        r.year <= toYear &&
        r.province !== 'Canada'
    );

    // group rows by province
    const grouped = {};
    filteredRows.forEach(r => {
      const prov = r.province;
      // add the province if it isn't in the dict yet
      if (!grouped[prov]) {
        grouped[prov] = { totalHoney: 0, totalColonies: 0, yields: [], count: 0 };
      }
      // add necessary fields to the item in the dictionary
      grouped[prov].totalHoney += r.production;
      grouped[prov].totalColonies += r.colonyCount;
      if (r.colonyCount > 0) grouped[prov].yields.push(r.production / r.colonyCount);
      grouped[prov].count += 1;
    });

    const results = Object.entries(grouped).map(([province, data]) => {
      // get the average of colonies and yield per year
      const avgColonies = data.totalColonies / data.count;
      const avgYieldPerColony = data.yields.reduce((a, b) => a + b, 0) / data.yields.length;
      // Math.round to round numbers to two decimals
      return {
        province,
        totalHoneyProduction: Math.round(data.totalHoney * 100) / 100,
        avgColonies: Math.round(avgColonies * 100) / 100,
        avgYieldPerColony: Math.round(avgYieldPerColony * 100) / 100
      };
    });

    setCache(cacheKey, results);
    setCacheHeaders(res);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute bee metrics', details: err.message });
  }
});

/**
 * @swagger
 * /api/bees/metrics:
 *   get:
 *     summary: Get list of available metric fields
 *     tags: [Bees]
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
bees.get('/metrics', async (req, res) => {
  try {
    const cacheKey = getCacheKey('bees:metrics');
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    const sample = await db.findOne({}, { projection: { _id: 0, province: 0, year: 0 } });
    if (!sample) return res.json([]);
    const metrics = Object.keys(sample);

    setCache(cacheKey, metrics);
    setCacheHeaders(res);
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch metrics', details: err.message });
  }
});

/**
 * @swagger
 * /api/bees/locations:
 *   get:
 *     summary: Get a list of available provinces
 *     tags: [Bees]
 *     responses:
 *       200:
 *         description: List of provinces
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *       500:
 *         description: Server error
 */
bees.get('/locations', async (req, res) => {
  try {
    const cacheKey = getCacheKey('bees:locations');
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    const allDocs = await db.find({}, { projection: { _id: 0, province: 1 } });
    const provinces = [...new Set(allDocs.map(d => d.province))];
    setCache(cacheKey, provinces);
    setCacheHeaders(res);
    res.json(provinces);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unique province list', details: err.message });
  }
});

/**
 * @swagger
 * /api/bees/yield-range:
 *   get:
 *     summary: Get minimum and maximum yield (production/colony count) across all data
 *     tags: [Bees]
 *     responses:
 *       200:
 *         description: Successfully returned yield range
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 min:
 *                   type: number
 *                   description: Minimum yield value
 *                 max:
 *                   type: number
 *                   description: Maximum yield value
 *       500:
 *         description: Server error
 */
bees.get('/yield-range', async (req, res) => {
  try {
    const cacheKey = getCacheKey('bees:yield-range');
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    const allYears = await db.find(
      {}, 
      { projection: { 
        _id: 0, province: 1, year: 1, production: 1, colonyCount: 1 
      } });
    
    // Calculate yield for each row and find min/max
    const yields = allYears.
      map(row => row.production / row.colonyCount).
      filter(Number.isFinite);
    
    if (yields.length === 0) {
      return res.json({ min: 0, max: 0 });
    }
    
    const min = Math.min(...yields);
    const max = Math.max(...yields);
    
    setCache(cacheKey, { min, max });
    setCacheHeaders(res);
    return res.json({ min, max });
  } catch(err) {
    res.status(500).json({ 
      message: 'Failed to compute yield range', 
      error: err.message 
    });
  }
});