// Libs
import mongoose from "mongoose";

// Utils
import '../utils/dns-fix.js';

// Shared
import { MONGODB_URI } from '../shared/env.js';

export async function connectToDatabase() {
  await mongoose.connect(MONGODB_URI);
}

export async function dropDatabase() {
  await mongoose.connection.dropDatabase();

  // dropDatabase also removes indexes; recreate the ones declared in the schemas
  await mongoose.syncIndexes();
}