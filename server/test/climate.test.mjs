import { expect } from 'chai';
import request from 'supertest';
import sinon from 'sinon';
import express from 'express';
import { describe, afterEach, it, beforeEach } from 'mocha';

import { climate } from '../routes/climate.mjs';
import { db } from '../db/db.js';
import { clearCache } from '../routes/cache.js';

const app = express();
app.use('/', climate);

describe('GET /climate', () => {
  afterEach(() => sinon.restore());
  beforeEach(() => {
    clearCache();
    sinon.stub(db, 'setCollection').resolves(); 
  });

  it('should return all data', async () => {
    const mockData = [{ province: 'Quebec', temp: 10 }];
    sinon.stub(db, 'find').resolves(mockData);
    const res = await request(app).get('/');
    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal(mockData);
  });

  it('should filter by province', async () => {
    const findStub = sinon.stub(db, 'find').resolves([]);
    await request(app).get('/').query({ province: 'Quebec' });
    expect(findStub.calledWith({ province: 'Quebec' })).to.be.true;
  });

  it('should return specific metrics', async () => {
    sinon.stub(db, 'findOne').resolves({ temp: 1, humidity: 2, rain: 3 });
    const findStub = sinon.stub(db, 'find').resolves([]);
    await request(app).get('/').query({ metric: 'temp,humidity' });
    const callArgs = findStub.firstCall.args[1].projection;
    expect(callArgs).to.include.keys('temp', 'humidity');
  });

  it('should return 400 for invalid metric', async () => {
    sinon.stub(db, 'findOne').resolves({ temp: 1 });
    const res = await request(app).get('/').query({ metric: 'badMetric' });
    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal('Invalid metric(s)');
  });

  it('should return 500 on DB error', async () => {
    sinon.stub(db, 'find').throws(new Error('DB fail'));
    const res = await request(app).get('/');
    expect(res.status).to.equal(500);
    expect(res.body.error).to.equal('Failed to fetch climate data');
  });

});

describe('GET /climate/metrics/:topMetric', () => {
  afterEach(() => sinon.restore());
  beforeEach(() => {
    clearCache();
    sinon.stub(db, 'setCollection').resolves(); 
  });

  it('should return sub-metrics for a valid topMetric', async () => {
    const sample = { temperature: { max: 1, min: 0 } };
    sinon.stub(db, 'findOne').resolves(sample);
    const res = await request(app).get('/metrics/temperature');
    expect(res.status).to.equal(200);
    expect(res.body).to.include.members(['max', 'min']);
    expect(res.body.length).to.equal(2);
  });

  it('should return empty array if topMetric missing', async () => {
    const sample = { precipitation: { rain: 1 } };
    sinon.stub(db, 'findOne').resolves(sample);
    const res = await request(app).get('/metrics/temperature');
    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal([]);
  });
});

describe('GET /climate/locations', () => {
  afterEach(() => sinon.restore());
  beforeEach(() => {
    clearCache();
    sinon.stub(db, 'setCollection').resolves(); 
  });

  it('should return unique locations', async () => {
    const aggregateStub = sinon.stub().returns({
      toArray: sinon.stub().resolves([{ location: 'Montreal' }, { location: 'Toronto' }])
    });
    sinon.stub(db, 'collection').get(() => ({ aggregate: aggregateStub }));
    const res = await request(app).get('/locations');
    expect(res.status).to.equal(200);
    expect(res.body).to.include.members(['Montreal', 'Toronto']);
  });

  it('should return 500 on DB error', async () => {
    const aggregateStub = sinon.stub().throws(new Error('DB fail'));
    sinon.stub(db, 'collection').get(() => ({ aggregate: aggregateStub }));
    const res = await request(app).get('/locations');
    expect(res.status).to.equal(500);
    expect(res.body.error).to.include('Failed to fetch unique location list');
  });
});
