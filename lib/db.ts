import mongoose from "mongoose";

let cachedConnection: typeof mongoose | null = null;
let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cachedConnection) {
    return cachedConnection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  if (!connectionPromise) {
    const dbName = process.env.MONGODB_DB_NAME ?? "feedback_portal";
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, { dbName });
  }

  cachedConnection = await connectionPromise;
  return cachedConnection;
}
