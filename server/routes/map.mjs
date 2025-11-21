import express from 'express';
import { db } from '../db/db.js';
import { utils, processClimateData } from './utils.mjs';
import { getCacheKey, getFromCache, setCache, setCacheHeaders } from './cache.js';
export const map = express.Router();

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
    const cacheKey = getCacheKey('map:all');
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

    const mapData = await utils.load(bees, climates);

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

    const cacheKey = getCacheKey('map:filtered', { year: year, province });
    const cached = getFromCache(cacheKey);
    
    if (cached) {
      setCacheHeaders(res);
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

    const map = await utils.load(bees, climates);

    setCache(cacheKey, map);
    setCacheHeaders(res);
    return res.json(map);
  } catch(err) {
    res.status(500).json( { message: 'Failed to compute map', error: err.message});
  }
});

map.get('/bee-climate', async (req, res) => {
  try {
    const { from, to } = req.query;
    const fromYear = parseInt(from);
    const toYear = parseInt(to);

    const cacheKey = getCacheKey('map:bee-climate', { from: fromYear, to: toYear });
    const cached = getFromCache(cacheKey);
    if (cached) {
      setCacheHeaders(res);
      return res.json(cached);
    }

    // Fetch bee data
    db.setCollection('bees');
    const beeRows = await db.find({});

    const filteredBees = beeRows.filter(
      r =>
        Number.isFinite(r.year) &&
        r.year >= fromYear &&
        r.year <= toYear &&
        r.province !== 'Canada'
    );

    // Group bees by province
    const grouped = {};
    filteredBees.forEach(r => {
      const prov = r.province;
      if (!grouped[prov]) {
        grouped[prov] = { totalHoney: 0, totalColonies: 0, yields: [], count: 0 };
      }
      grouped[prov].totalHoney += r.production;
      grouped[prov].totalColonies += r.colonyCount;
      if (r.colonyCount > 0) {
        grouped[prov].yields.push(r.production / r.colonyCount);
      }
      grouped[prov].count += 1;
    });

    const beeSummary = Object.entries(grouped).map(([province, data]) => {
      const avgColonies = data.totalColonies / data.count;
      const avgYield = data.yields.length
        ? data.yields.reduce((a, b) => a + b, 0) / data.yields.length
        : 0;
      return {
        province,
        totalHoney: Math.round(data.totalHoney * 100) / 100,
        avgColonies: Math.round(avgColonies * 100) / 100,
        avgYield: Math.round(avgYield * 100) / 100
      };
    });

    // Fetch climate data
    db.setCollection('climateData');
    const climates = await db.find({});
    const climateByProv = await processClimateData(climates);

    // Merge bee and climate data
    const merged = beeSummary.
      map(bee => {
        const climate = climateByProv.get(bee.province);
        return {
          province: bee.province,
          totalHoney: bee.totalHoney,
          avgColonies: bee.avgColonies,
          avgYield: bee.avgYield,
          avgTemp: climate?.avgTemp ?? null,
          avgPrecip: climate?.avgPrecip ?? null
        };
      }).
      filter(
        d =>
          Number.isFinite(d.avgTemp) &&
          Number.isFinite(d.avgPrecip) &&
          Number.isFinite(d.totalHoney)
      );

    setCache(cacheKey, merged);
    setCacheHeaders(res);
    res.json(merged);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compute bee-climate correlation data',
      details: err.message
    });
  }
});
