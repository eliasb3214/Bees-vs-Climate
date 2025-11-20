import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { db } from '../db/db.js';
import process from 'node:process';

/**
 * Parses a file 
 *
 * @param {string} filePath 
 * @returns {Promise<Array>} Array of { province, year, production, colonyCount } objects
 */
export async function parseCSV(filePath) {
  const data = await readFile(filePath, 'utf-8');
  //trims 
  const lines = data.trim().split(/\r?\n/);

  const headers = lines[0].split(',');
  const records = [];
  const colonies = {};

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
            
    /* maps each value of the row to it's respective header */
    const row = Object.fromEntries(
      headers.map((h, j) => [h, cols[j]?.trim()])
    );
    /* should be the same for colony and total honey fields */
    const key = `${row['GEO']}-${row['REF_DATE']}`;

    if (row['Estimates'] === 'Colonies') {
      colonies[key] = Number(row['VALUE']);
    }
    if (row['Estimates'] === 'Production of natural honey, total [16133111]'){
      records.push({
        province: row['GEO'],
        year: Number(row['REF_DATE']),
        production: Number(row['VALUE']) * 1000,
        colonyCount: colonies[key] ? colonies[key] : null
      });
    }
  }

  return records;
}

/* this is all because the total honey line has a comma in its title
the quotes signify it's not two separate fields
I don't know the regex for that so I made a special line parser. */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
      /* if not in quotes separate fieldss by the comma */
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
      /* if in quotes ignore commas/treat them as normal characters */
    } else {
      current += char;
    }
  }
  /* add the last field, since it doesn't have a comma */
  result.push(current);
  return result;
}

/**
 * Populates the database
 *
 * @param {db} db
 * @param {Array} data Array of objects either bees or climate
 * @param {string} dbName 
 * @param {string} collection 
 */
async function PopulateDB(db, data, dbName, collection) {
  try {
    await db.connect(dbName);
    await db.dropCollection(collection).catch(() => {});
    await db.createCollection(collection);
    await db.setCollection(collection);
    await db.insertMany(data);
  } catch (err) {
    console.error(err);
  }finally {
    await db.close();
  }
}


if (fileURLToPath(import.meta.url) === process.argv[1]) {
  process.loadEnvFile();
  const filePath = './utils/beeData/32100353.csv';
  parseCSV(filePath).then((results) => {
    PopulateDB(db, results, process.env.DB_NAME, 'bees');
  });
}