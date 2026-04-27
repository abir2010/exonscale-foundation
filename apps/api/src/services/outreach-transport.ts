export class OutreachPermanentError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "OutreachPermanentError";
    this.code = code;
  }
}

export type SendOutreachEmailInput = {
  toEmail: string;
  fromEmail: string;
  subject: string;
  html: string;
  text?: string;
};

export type SendOutreachEmailResult = {
  messageId: string;
};

export interface OutreachTransport {
  sendEmail(input: SendOutreachEmailInput): Promise<SendOutreachEmailResult>;
}

type ResendTransportOptions = {
  apiKey?: string;
  sandboxMode?: boolean;
};

const RESEND_API_URL = "https://api.resend.com/emails";

export function createResendTransport(options: ResendTransportOptions): OutreachTransport {
  return {
    async sendEmail(input) {
      if (!options.apiKey) {
        if (options.sandboxMode) {
          return { messageId: `sandbox-${Date.now()}` };
        }

        throw new OutreachPermanentError(
          "resend_not_configured",
          "RESEND_API_KEY is missing. Configure it before sending outreach emails."
        );
      }

      const response = await fetch(RESEND_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: input.fromEmail,
          to: [input.toEmail],
          subject: input.subject,
          html: input.html,
          text: input.text
        })
      });

      if (!response.ok) {
        const rawError = await response.text();
        const message = `Resend send failed (${response.status}). ${rawError.slice(0, 300)}`;

        if (response.status >= 400 && response.status < 500) {
          throw new OutreachPermanentError("resend_rejected", message);
        }

        throw new Error(message);
      }

      const payload = (await response.json()) as { id?: string };
      if (!payload.id) {
        throw new Error("Resend send succeeded without message id.");
      }

      return { messageId: payload.id };
    }
  };
}
