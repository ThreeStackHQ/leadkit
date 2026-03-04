interface LeadKitConfig {
  apiKey: string;
  endpoint?: string;
}

interface IdentifyParams {
  externalId: string;
  email?: string;
  name?: string;
  company?: string;
  title?: string;
  phone?: string;
  country?: string;
  properties?: Record<string, unknown>;
}

interface TrackParams {
  externalId: string;
  event: string;
  properties?: Record<string, unknown>;
  url?: string;
}

class LeadKitClient {
  private apiKey: string;
  private endpoint: string;
  private queue: Array<() => Promise<void>> = [];
  private processing = false;

  constructor(config: LeadKitConfig) {
    this.apiKey = config.apiKey;
    this.endpoint = (config.endpoint ?? "https://app.leadkit.dev").replace(
      /\/$/,
      ""
    );
  }

  identify(params: IdentifyParams): void {
    this.enqueue(async () => {
      await this.post("/api/v1/identify", params);
    });
  }

  track(params: TrackParams): void {
    this.enqueue(async () => {
      await this.post("/api/v1/track", {
        ...params,
        url: params.url ?? (typeof window !== "undefined" ? window.location.href : undefined),
      });
    });
  }

  private enqueue(fn: () => Promise<void>): void {
    this.queue.push(fn);
    if (!this.processing) {
      this.flush();
    }
  }

  private async flush(): Promise<void> {
    this.processing = true;
    while (this.queue.length > 0) {
      const fn = this.queue.shift();
      if (fn) {
        try {
          await fn();
        } catch {
          // Silently fail in production snippet
        }
      }
    }
    this.processing = false;
  }

  private async post(path: string, data: unknown): Promise<void> {
    const url = this.endpoint + path;
    try {
      await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(data),
        keepalive: true,
      });
    } catch {
      // Silently fail
    }
  }
}

// Export for IIFE — attaches to window.LeadKit
(function () {
  const w = typeof window !== "undefined" ? window : undefined;
  if (w) {
    (w as unknown as Record<string, unknown>).LeadKit = LeadKitClient;
  }
})();

export { LeadKitClient };
