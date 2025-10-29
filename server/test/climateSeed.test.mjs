import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import os from 'node:os';
import { seedClimateData } from '../utils/seed.js';
chai.use(chaiAsPromised);
const expect = chai.expect;

describe('seedClimateData using temp files', () => {
  it('loads all CSV files and returns a map keyed by station id', async () => {
    const data = await seedClimateData();
    expect(data).to.be.an('object');
    const ids = Object.keys(data);
    expect(ids.length).to.be.greaterThan(0);

    const id = ids[0];
    const station = data[id];
  
    expect(station).to.be.an('object');
    expect(station).to.include.keys('id', 'latitude', 'longitude');
    expect(station.id).to.equal(id);
  })
});