/**
 * @swagger
 * tags:
 *   name: Bees
 *   description: Bee statistics API endpoints
 */

import { db } from '../db/db.js';
import express from 'express';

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
    const sample = await db.findOne({}, { projection: { _id: 0, province: 0, year: 0 } });
    if (!sample) return res.json([]);
    const metrics = Object.keys(sample);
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
    const allDocs = await db.find({}, { projection: { _id: 0, province: 1 } });
    const provinces = [...new Set(allDocs.map(d => d.province))];
    res.json(provinces);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unique province list', details: err.message });
  }
});