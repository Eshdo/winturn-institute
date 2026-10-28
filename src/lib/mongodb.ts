import { MongoClient } from 'mongodb';
import dns from 'dns';

function setDns() {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    // Ignore in environments where setServers is restricted
  }
}

setDns();

const uri = process.env.MONGODB_URI;
const options = {};

async function connectToMongo(): Promise<MongoClient> {
  if (!uri) {
    throw new Error('Please add your MongoDB connection string to your environment variables (MONGODB_URI).');
  }
  setDns();
  const client = new MongoClient(uri, options);
  return await client.connect();
}

let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    globalWithMongo._mongoClientPromise = connectToMongo();
  }

  clientPromise = globalWithMongo._mongoClientPromise.catch(() => {
    globalWithMongo._mongoClientPromise = connectToMongo();
    return globalWithMongo._mongoClientPromise;
  });
} else {
  clientPromise = connectToMongo();
}

export default clientPromise;
