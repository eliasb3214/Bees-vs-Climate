import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import os from 'node:os';
import { parseCSV } from '../utils/beeSeed.js';
import { describe, afterEach, it, beforeEach } from 'mocha';
import { clearCache } from '../routes/cache.js';
chai.use(chaiAsPromised);
const expect = chai.expect;
let tmpDir = '';
describe('parseCSV using temp files', () => {

  beforeEach(async () => {
    clearCache();
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'bees-'));
  });
  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  async function writeCSV(name, lines) {
    const filePath = path.join(tmpDir, name);
    await fs.writeFile(filePath, lines.join('\n'), 'utf-8');
    return filePath;
  }

  it(
    'parses rows, matches colonies by GEO-REF_DATE, multiplies production by 1000, trims cells'
    , async () => {
      const csv = [
        'REF_DATE,GEO,Estimates,VALUE',
        '2020,Quebec,Colonies,1234',
        '2020,Quebec,"Production of natural honey, total [16133111]",5.6',
        '2021,  Quebec  , Colonies ,  2000  ',
        '2021,Quebec,"Production of natural honey, total [16133111]",7'
      ];
      const filePath = await writeCSV('ok.csv', csv);
      const out = await parseCSV(filePath);
      expect(out).to.deep.equal([
        { province: 'Quebec', year: 2020, production: 5600, colonyCount: 1234 },
        { province: 'Quebec', year: 2021, production: 7000, colonyCount: 2000 }
      ]);
    });

  it('sets colonyCount null when colonies row is missing', async () => {
    const csv = [
      'REF_DATE,GEO,Estimates,VALUE',
      '2019,Ontario,"Production of natural honey, total [16133111]",3.2'
    ];
    const filePath = await writeCSV('no-colonies.csv', csv);
    const out = await parseCSV(filePath);

    expect(out).to.deep.equal([
      { province: 'Ontario', year: 2019, production: 3200, colonyCount: null }
    ]);
  });

  it('throws an error for a missing file', async () => {
    await expect(parseCSV(path.join(tmpDir, 'missing.csv'))).
      to.eventually.be.rejected;
  });
});

