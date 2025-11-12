import process from 'node:process';
import { fileURLToPath } from 'url';
import { db } from '../db/db.js';
import { parseCSV } from './beeSeed.js';
import { seedClimateData } from './seed.js';

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  process.loadEnvFile();

  const beeFilePath = 'server/utils/beeData/32100353.csv';
  const climatePath = 'server/utils/climateData';
  const climateData = '1991-2020_Canadian_Climate_Normals_CANADA_Data.csv';
  const climateMetadata = '1991_2020_Canadian_Climate_Normals_CANADA_station_inventory.csv';

  (async () => {
    try {
      // await connection
      await db.connect(process.env.DB_NAME);

      const beeResults = await parseCSV(beeFilePath);
      await db.PopulateDB(beeResults, 'bees', process.env.DB_NAME);

      const climateResults = await seedClimateData(climatePath, climateData, climateMetadata);
      await db.PopulateDB(climateResults, 'climateData', process.env.DB_NAME);

    } catch (err) {
      console.error(err);
    } finally {
      await db.close();
    }
  })();
}