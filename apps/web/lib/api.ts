import { env } from "./env";

export type ApiHealth = {
  status: string;
  service: string;
  timestamp: string;
};

export type AutomationJobsResponse = {
  items: Array<{ id?: string; name?: string; status?: string }>;
  meta?: {
    message?: string;
  };
};

export class ApiClientError extends Error {
  readonly status: number;
  readonly endpoint: string;

  constructor(message: string, status: number, endpoint: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.endpoint = endpoint;
  }
}

async function fetchJson<T>(path: string): Promise<T> {
  const endpoint = `${env.NEXT_PUBLIC_API_BASE_URL}${path}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.NEXT_PUBLIC_API_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new ApiClientError(
        `Request failed with status ${response.status}`,
        response.status,
        endpoint
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError("Request timed out", 504, endpoint);
    }

    throw new ApiClientError("Network request failed", 503, endpoint);
  } finally {
    clearTimeout(timeoutId);
  }
}

export function fetchApiHealth(): Promise<ApiHealth> {
  return fetchJson<ApiHealth>("/healthz");
}

export function fetchAutomationJobs(): Promise<AutomationJobsResponse> {
  return fetchJson<AutomationJobsResponse>("/api/v1/automation/jobs");
}
