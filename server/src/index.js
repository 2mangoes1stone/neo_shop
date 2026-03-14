import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
// Load .env from server/ first, fall back to repo root
config({ path: resolve(__dirname, '../../.env') });
config({ path: resolve(__dirname, '../.env') });
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import mongoose from 'mongoose';
import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './schema/resolvers.js';
import { startPricingJob } from './jobs/pricingJob.js';

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/neo_shop';

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const app = express();
  app.use(cors());
  app.use(express.json());

  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();

  app.use('/graphql', expressMiddleware(server));

  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });

  // Start weekly price caching job (also runs immediately on startup)
  const demoMode = process.env.DEMO_MODE === 'true';
  console.log(`[neo_shop] DEMO_MODE=${demoMode} — ${demoMode ? 'using mock prices' : 'using live APIs'}`);
  startPricingJob();
}

start().catch(console.error);
