import { expect } from 'chai';
import request from 'supertest';
import sinon from 'sinon';
import express from 'express';
import { describe, afterEach, it, beforeEach } from 'mocha';
import { clearCache } from '../routes/cache.js';
import { bees } from '../routes/bees.mjs';
import { db } from '../db/db.js';

const app = express();
app.use('/', bees);

describe('Bees route validation tests', () => {
  afterEach(() => sinon.restore());
  beforeEach(() => {
    clearCache();
    sinon.stub(db, 'setCollection').resolves(); 
  });

  it('should filter by province', async () => {
    const findStub = sinon.stub(db, 'find').resolves([{
      '_id': {
        '$oid': '690182abc33f86f0b37d0c90'
      },
      'province': 'Quebec',
      'year': 1924,
      'production': 4352000,
      'colonyCount': 89830
    }]);
    const res = await request(app).get('/').query({ province: 'Quebec' });
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(findStub.calledWith({ province: 'Quebec' })).to.be.true;
    expect(res.body).to.deep.equal([{
      province: 'Quebec',
      year: 1924,
      production: 4352000,
      colonyCount: 89830
    }]);
  });

  it('should filter by year', async () => {
    const findStub = sinon.stub(db, 'find').resolves([{
      '_id': {
        '$oid': '690182abc33f86f0b37d0c90'
      },
      'province': 'Quebec',
      'year': 1924,
      'production': 4352000,
      'colonyCount': 89830
    }]);
    const res = await request(app).get('/').query({ year: 1924 });
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(findStub.calledWith({ year: 1924 })).to.be.true;
    expect(res.body).to.deep.equal([{
      province: 'Quebec',
      year: 1924,
      production: 4352000,
      colonyCount: 89830
    }]);
  });

  it('should return 400 for a bad query', async () => {
    const findStub = sinon.stub(db, 'find').resolves([{
      '_id': {
        '$oid': '690182abc33f86f0b37d0c90'
      },
      'province': 'Quebec',
      'year': 1924,
      'production': 4352000,
      'colonyCount': 89830
    }]);
    const res = await request(app).get('/').query({ test: 10 });
    expect(res.status).to.equal(400);
    expect(res.body).to.be.an('object');
    expect(findStub.calledWith({ test: 10})).to.be.false;
  });

  it('should return 400 for a bad province', async() => {
    const findStub = sinon.stub(db, 'find').resolves([{
      '_id': {
        '$oid': '690182abc33f86f0b37d0c90'
      },
      'province': 'Quebec',
      'year': 1924,
      'production': 4352000,
      'colonyCount': 89830
    }]);
    const res = await request(app).get('/').query({ province: 'Test' });
    expect(res.status).to.equal(400);
    expect(res.body).to.be.an('object');
    expect(findStub.calledWith({ province: 'Test'})).to.be.false;
  });

  it('should return 400 for a bad year', async() => {
    const findStub = sinon.stub(db, 'find').resolves([{
      '_id': {
        '$oid': '690182abc33f86f0b37d0c90'
      },
      'province': 'Quebec',
      'year': 1924,
      'production': 4352000,
      'colonyCount': 89830
    }]);
    const res = await request(app).get('/').query({ year: 0 });
    expect(res.status).to.equal(400);
    expect(res.body).to.be.an('object');
    expect(findStub.calledWith({ province: 'Test'})).to.be.false;
  });

  it('should return a list of metrics', async () => {
    const findOneStub = sinon.stub(db, 'findOne').resolves({ colonyCount: 100, production: 200 });

    const res = await request(app).get('/metrics');
  
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(res.body).to.deep.equal(['colonyCount', 'production']);
  
    findOneStub.restore();
  });
  
  it('should return a list of provinces', async () => {
    const findStub = sinon.stub(db, 'find').resolves([
      { province: 'Ontario' },
      { province: 'Quebec' },
      { province: 'Ontario' }
    ]);
  
    const res = await request(app).get('/locations');
  
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(res.body).to.have.members(['Ontario', 'Quebec']);
  
    findStub.restore();
  });

  it('should return min and max yield across all rows', async () => {
    const rows = [
      { province: 'Quebec', year: 2000, production: 100, colonyCount: 10 },
      { province: 'Ontario', year: 2001, production: 50, colonyCount: 5 },
      { province: 'Alberta', year: 2002, production: 30, colonyCount: 6 }
    ];

    const findStub = sinon.stub(db, 'find').resolves(rows);

    const res = await request(app).get('/yield-range');

    expect(res.status).to.equal(200);
    expect(findStub.calledOnce).to.be.true;
    expect(res.body).to.deep.equal({ min: 5, max: 10 });
  });

  it('should return zeros when no valid rows exist', async () => {
    sinon.stub(db, 'find').resolves([]);

    const res = await request(app).get('/yield-range');

    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal({ min: 0, max: 0 });
  });

});
