import express from 'express';
import { db } from '../db/db.js';
import { utils } from './utils.mjs';
export const map = express.Router();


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

    await db.setCollection('bees');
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

    // If fetching all years, group by year
    if (!year) {
      const grouped = map.reduce((acc, row) => {
        if (!acc[row.year]) acc[row.year] = [];
        acc[row.year].push(row);
        return acc;
      }, {});
      return res.json(grouped);
    } 

    return res.json(map);
  } catch(err) {
    res.status(500).json( { message: 'Failed to compute map', error: err.message});
  }
});
