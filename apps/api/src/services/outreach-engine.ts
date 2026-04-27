import { env } from "../config/env";
import {
  claimDueOutreachMessages,
  computeRetryPlan,
  markOutreachMessageFailed,
  markOutreachMessageSent
} from "./outreach-service";
import {
  createResendTransport,
  OutreachPermanentError,
  type OutreachTransport
} from "./outreach-transport";

export type DispatchResult = {
  claimed: number;
  sent: number;
  failed: number;
  retried: number;
};

const outreachTransport = createResendTransport({
  apiKey: env.RESEND_API_KEY,
  sandboxMode: env.NODE_ENV !== "production"
});

export async function dispatchDueOutreachMessages(input?: {
  now?: Date;
  limit?: number;
  transport?: OutreachTransport;
}): Promise<DispatchResult> {
  const now = input?.now ?? new Date();
  const limit = input?.limit ?? env.OUTREACH_DISPATCH_BATCH_SIZE;
  const transport = input?.transport ?? outreachTransport;

  const messages = await claimDueOutreachMessages({ now, limit });

  let sent = 0;
  let failed = 0;
  let retried = 0;

  for (const message of messages) {
    try {
      const delivery = await transport.sendEmail({
        toEmail: message.toEmail,
        fromEmail: message.fromEmail,
        subject: message.subject,
        html: message.html,
        text: message.text ?? undefined
      });

      await markOutreachMessageSent(message.id, delivery.messageId, now);
      sent += 1;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown send failure";
      const plan =
        error instanceof OutreachPermanentError
          ? { shouldRetry: false, retryAt: null }
          : computeRetryPlan(message, now);

      await markOutreachMessageFailed(message.id, detail, plan);

      if (plan.shouldRetry) {
        retried += 1;
      } else {
        failed += 1;
      }
    }
  }

  return {
    claimed: messages.length,
    sent,
    failed,
    retried
  };
}
