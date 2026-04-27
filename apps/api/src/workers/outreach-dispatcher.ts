import { env } from "../config/env";
import { dispatchDueOutreachMessages } from "../services/outreach-engine";

let timer: NodeJS.Timeout | null = null;
let isRunning = false;

export function startOutreachDispatchLoop(): void {
  if (!env.OUTREACH_LOOP_ENABLED || timer) {
    return;
  }

  timer = setInterval(async () => {
    if (isRunning) {
      return;
    }

    isRunning = true;
    try {
      await dispatchDueOutreachMessages({
        limit: env.OUTREACH_DISPATCH_BATCH_SIZE
      });
    } catch (error) {
      console.error("outreach dispatch loop error", error);
    } finally {
      isRunning = false;
    }
  }, env.OUTREACH_DISPATCH_INTERVAL_MS);
}

export function stopOutreachDispatchLoop(): void {
  if (!timer) {
    return;
  }

  clearInterval(timer);
  timer = null;
  isRunning = false;
}
