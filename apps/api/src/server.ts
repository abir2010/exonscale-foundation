import { app } from "./app";
import { env } from "./config/env";
import { connectMongo } from "./db/connect";
import { startOutreachDispatchLoop } from "./workers/outreach-dispatcher";

async function bootstrap() {
  try {
    await connectMongo(env.MONGODB_URI);
    app.listen(env.PORT, () => {
      console.log(`exonscale-api listening on ${env.PORT}`);
      startOutreachDispatchLoop();
    });
  } catch (error) {
    console.error("fatal startup error", error);
    process.exit(1);
  }
}

void bootstrap();
