import express from 'express';
import { db } from '../db/db.js';
import { utils } from './utils.mjs';
export const map = express.Router();

// Server-side cache
const cache = new Map();
const CACHE_TTL = 31536000;

function getCacheKey(type, params = {}) {
  return `${type}:${JSON.stringify(params)}`;
}

function getFromCache(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// Cache control middleware
function setCacheHeaders(res, maxAge = 31536000) {
  res.set('Cache-Control', `public, max-age=${maxAge}`);
  res.set('ETag', `"${Date.now()}"`);
}

/**
 * @swagger
 * /api/map/all:
 *   get:
 *     summary: Get map data for all years grouped by year
 *     tags: [Map]
 *     responses:
 *       200:
 *         description: Successfully returned map data grouped by year
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties:
 *                 type: array
 *                 items:
 *                   type: object
 *       500:
 *         description: Server error
 */
map.get('/all', async (req, res) => {
  try {
    const cacheKey = getCacheKey('all');
    const cached = getFromCache(cacheKey);
    
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    await db.setCollection('bees');
    const bees = await db.find({}, { 
      projection: { _id: 0, province: 1, year: 1, production: 1, colonyCount: 1 } 
    });

    await db.setCollection('climateData');
    const climates = await db.find({}, { 
      projection: { _id: 0, province: 1, Temperature: 1, Precipitation: 1 } 
    });

    const mapData = await load(bees, climates);

    const grouped = mapData.reduce((acc, row) => {
      if (!acc[row.year]) acc[row.year] = [];
      acc[row.year].push(row);
      return acc;
    }, {});

    setCache(cacheKey, grouped);
    setCacheHeaders(res);
    return res.json(grouped);
  } catch (err) {
    res.status(500).json({ message: 'Failed to compute map', error: err.message });
  }
});

/**
 * @swagger
 * /api/map:
 *   get:
 *     summary: Get map data filtered by year and province
 *     tags: [Map]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: int
 *         description: Filter results by year
 *       - in: query
 *         name: province
 *         schema:
 *           type: string
 *         description: Filter results by province
 *     responses:
 *       200:
 *         description: Successfully returned map data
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
map.get('/', async (req, res) => {
  try {
    const { year, province } = req.query;
    const allowed = ['year', 'province'];
    const invalid = Object.keys(req.query).filter(q => !allowed.includes(q));
    if (invalid.length > 0) {
      return res.status(400).json({ error: 'Invalid query parameter(s)' });
    }

    const beeFilter = {};
    if (year) {
      if (year < 1924 || year > 2024) {
        return res.status(400).json({ 
          error: 'Year must be between 1924 and 2024' 
        });
      }
      if (!Number.isInteger(parseInt(year)) && !(year === undefined)) {
        return res.status(400).json({ 
          error: 'Year must be an integer' 
        });
      }
      beeFilter.year = parseInt(year);
    }

    if (province) {
      beeFilter.province = province;
    }

    // Check server cache
    const cacheKey = getCacheKey('filtered', { year: year, province });
    const cached = getFromCache(cacheKey);
    
    if (cached) {
      setCacheHeaders(res, 300);
      return res.json(cached);
    }

    await db.setCollection('bees');

    const bees = await db.find(
      beeFilter, 
      { projection: { 
        _id: 0, province: 1, year: 1, production: 1, colonyCount: 1 
      } });

    await db.setCollection('climateData');
    const climates = await db.find({}, { 
      projection: { 
        _id: 0, province: 1, Temperature: 1, Precipitation: 1 
      } 
    });

    const map = await load(bees, climates);

    return res.json(map);
  } catch(err) {
    res.status(500).json( { message: 'Failed to compute map', error: err.message});
  }
});
