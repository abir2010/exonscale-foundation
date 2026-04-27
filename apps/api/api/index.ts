import serverless from "serverless-http";
import { app } from "../src/app";
import { env } from "../src/config/env";
import { connectMongo } from "../src/db/connect";

let connected = false;

async function ensureConnection() {
  if (!connected) {
    await connectMongo(env.MONGODB_URI);
    connected = true;
  }
}

export default async function handler(req: unknown, res: unknown) {
  await ensureConnection();
  return serverless(app)(req as never, res as never);
}
