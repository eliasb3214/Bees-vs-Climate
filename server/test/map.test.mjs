import * as chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
import supertest from 'supertest';
import sinon from 'sinon';
import { describe, beforeEach, afterEach, it } from 'mocha';

import { map } from '../routes/map.mjs';
import express from 'express';
import { db } from '../db/db.js';
import { utils } from '../routes/utils.mjs';

chai.use(chaiAsPromised);
const expect = chai.expect;

let app;
let setCollectionStub;
let findStub;
let loadStub;

describe('GET /api/map route', () => {

  beforeEach(() => {
    app = express();
    app.use('/api/map', map);

    setCollectionStub = sinon.stub(db, 'setCollection').resolves();
    findStub = sinon.stub(db, 'find');
    loadStub = sinon.stub(utils, 'load');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('returns 400 for invalid query parameters', async () => {
    const res = await supertest(app).
      get('/api/map?wrong=123').
      expect(400);

    expect(res.body).to.deep.equal({ error: 'Invalid query parameter(s)' });
  });

  it('returns 400 for non-integer year', async () => {
    const res = await supertest(app).
      get('/api/map?year=abc').
      expect(400);

    expect(res.body.error).to.equal('Year must be an integer');
  });

  it('returns 400 when year is out of range', async () => {
    const res = await supertest(app).
      get('/api/map?year=1800').
      expect(400);

    expect(res.body.error).to.equal('Year must be between 1924 and 2024');
  });

  it('calls db correctly and returns merged map', async () => {
    findStub.
      onFirstCall().resolves([
        { province: 'Ontario', year: 2020, production: 5000, colonyCount: 2000 }
      ]).
      onSecondCall().resolves([
        { province: 'Ontario', Temperature: 10, Precipitation: 150 }
      ]);

    loadStub.resolves([
      {
        province: 'Ontario',
        year: 2020,
        production: 5000,
        colonyCount: 2000,
        Temperature: 10,
        Precipitation: 150
      }
    ]);

    const res = await supertest(app).
      get('/api/map?year=2020&province=Ontario').
      expect(200);

    expect(setCollectionStub.calledTwice).to.equal(true);
    expect(findStub.calledTwice).to.equal(true);

    expect(res.body).to.deep.equal([
      {
        province: 'Ontario',
        year: 2020,
        production: 5000,
        colonyCount: 2000,
        Temperature: 10,
        Precipitation: 150
      }
    ]);
  });

  it('returns 500 when an exception occurs', async () => {
    setCollectionStub.rejects(new Error('boom'));

    const res = await supertest(app).
      get('/api/map').
      expect(500);

    expect(res.body.message).to.equal('Failed to compute map');
  });

});
