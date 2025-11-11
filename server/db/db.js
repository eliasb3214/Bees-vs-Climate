import { MongoClient, ServerApiVersion } from 'mongodb';
import process from 'node:process';

process.loadEnvFile();
const dbUrl = process.env.ATLAS_URI;

let instance = null;

class DB {
  constructor(){
    if (!instance){
      instance = this;
      this.mongoClient = null;
      this.db = null;
      this.collection = null;
    }
    return instance;
  }
  async connect(dbName) {
    if (this.db){
      return;
    }
    this.mongoClient = new MongoClient(dbUrl, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      }
    });
    await this.mongoClient.connect();
    this.db = this.mongoClient.db(dbName);
    await this.db.command({ ping: 1 });
    //console.log('Successfully connected to MongoDB database ' + dbName);
  }
  async close() {
    await this.mongoClient.close();
    this.db = null;
    this.collection = null;
  }
  async createCollection(collectionName) {
    await this.db.createCollection(collectionName);
  }
  async dropCollection(collectionName) {
    await this.db.dropCollection(collectionName);
  }
  async setCollection(collectionName) {
    this.collection = this.db.collection(collectionName);
  }
  checkCollection() {
    if (!this.collection) {
      throw new Error('No collection found');
    }
  }
  async find(filter, { projection, sort, limit, skip } = {}) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    const cursor = this.collection.find(filter);
    if (projection) {
      cursor.project(projection);
    }
    if (sort) {
      cursor.sort(sort);
    }
    if (limit) {
      cursor.limit(limit);
    }
    if (skip) {
      cursor.skip(skip);
    }
    return await cursor.toArray();
  }
  async findOne(filter, { projection } = {}) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    return await this.collection.findOne(filter, { projection });
  }
  async insertOne(obj) {
    this.checkCollection();
    if (!obj) {
      throw new Error('Obj required');
    }
    const result = await this.collection.insertOne(obj);
    return result.insertedId;
  }
  async insertMany(list) {
    this.checkCollection();
    if (!list) {
      throw new Error('List required');
    }
    const result = await this.collection.insertMany(list);
    return result.insertedCount;
  }
  async insertBigMany(list) {
    this.checkCollection();
    if (!list) {
      throw new Error('List required');
    }

    const total = list.length;
    let saved = 0;

    for (const data of list) {
      // eslint-disable-next-line no-await-in-loop
      await this.collection.insertOne(data);
      saved++;
      process.stdout.write(
        `Progress: ${saved}/${total} objects saved in ${this.collection.collectionName}\r`
      );
    }

    return saved;
  }
  async findOneAndUpdate(filter, update) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    const result = await this.collection.findOneAndUpdate(
      filter, { $set: update },
      { returnDocument: 'after' }
    );
    return result.value;
  }
  async updateMany(filter, update) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    const result = await this.collection.updateMany(filter, { $set: update });
    return result.modifiedCount;
  }
  async findOneAndDelete(filter) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    const result = await this.collection.findOneAndDelete(filter);
    return result.value;
  }
  async deleteMany(filter) {
    this.checkCollection();
    if (!filter) {
      throw new Error('Filter required');
    }
    const result = await this.collection.deleteMany(filter);
    return result.deletedCount;
  }
  async PopulateDB(data, collection) {
    try {
      await this.dropCollection(collection).catch(() => {});
      await this.createCollection(collection);
      await this.setCollection(collection);
      await this.insertBigMany(data);
    } catch (err) {
      console.error(err);
    }
  }
}

export const db = new DB();