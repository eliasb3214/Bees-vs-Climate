import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
import { describe, it, beforeEach } from 'mocha';
import { seedClimateData } from '../utils/seed.js';
import path from 'path';
import { clearCache } from '../routes/cache.js';

chai.use(chaiAsPromised);
const expect = chai.expect;

describe('seedClimateData using temp files', () => {
  beforeEach(() => {
    clearCache();
  });
  
  const testFilePath = path.resolve('./utils/climateData');
  const dataFile = '1991-2020_Canadian_Climate_Normals_CANADA_Data.csv';
  const metaFile = '1991_2020_Canadian_Climate_Normals_CANADA_station_inventory.csv';

  it('loads all CSV files and returns an array of stations with geo info', async () => {
    const data = await seedClimateData(testFilePath, dataFile, metaFile);

    expect(data).to.be.an('array');
    expect(data.length).to.be.greaterThan(0);

    const station = data[0];
    expect(station).to.be.an('object');
    expect(station).to.include.keys('location', 'LATITUDE', 'LONGITUDE');
  });
});