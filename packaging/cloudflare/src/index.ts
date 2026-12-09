// Saracen Bridge Studio, web version, on Cloudflare (1.3.13).
// One Durable Object ("studio") owns one container running the Studio. Every request is passed to it; the container
// starts on the first request, sleeps after 30 minutes with no one using it, and keeps its data in R2 (see
// cloud_sync.py). Secrets (set in the Worker's Settings › Variables and Secrets, never in this file):
//   STUDIO_AI_KEY (optional; an admin can add the key in the Studio instead), R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
//   STUDIO_RESET_CODE (optional, 1.3.17; at least 16 characters): turns on "Forgot your password?" on the sign-in page.
//   Only this Worker ever sees the code. When the code typed on that page matches, the request goes on to the Studio
//   with x-studio-reset set to the code's SHA-256, and the Studio lets each code set one password. The header is
//   removed from every other request, so it can't be sent from outside.
import { DurableObject } from "cloudflare:workers";

export interface Env {
  STUDIO: DurableObjectNamespace<Studio>;
  R2_ACCOUNT_ID: string;
  R2_BUCKET: string;
  STUDIO_PUBLIC_URL: string;
  STUDIO_AI_PROVIDER?: string;
  STUDIO_AI_MODEL?: string;
  STUDIO_AI_KEY?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  STUDIO_RESET_CODE?: string;
}

const PORT = 8080;
const RESET_PATH = "/api/web/reset-password";
const RESET_HEADER = "x-studio-reset";

async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

function hex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function refuse(status: number, detail: string): Response {
  return new Response(JSON.stringify({ detail }), { status, headers: { "content-type": "application/json" } });
}

// 1.3.17: "Forgot your password?" Checked here, where the code lives; the Studio never sees the code itself.
async function resetRequest(request: Request, env: Env): Promise<Request | Response> {
  const secret = env.STUDIO_RESET_CODE || "";
  if (secret.length < 16) return refuse(403, "Password reset is switched off. Tim or Jon switches it on in Cloudflare.");
  let body: { email?: unknown; code?: unknown; new?: unknown };
  try {
    body = await request.json();
  } catch {
    return refuse(400, "Fill in your email, the reset code and a new password.");
  }
  const want = await sha256(secret);
  const got = await sha256(String(body.code ?? ""));
  if (!crypto.subtle.timingSafeEqual(want, got)) {
    await new Promise((r) => setTimeout(r, 1000));
    return refuse(403, "That reset code isn't right.");
  }
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  headers.set(RESET_HEADER, hex(want));
  headers.set("content-type", "application/json");
  return new Request(request.url, {
    method: "POST",
    headers,
    body: JSON.stringify({ email: String(body.email ?? ""), new: String(body.new ?? "") }),
  });
}
const IDLE_MS = 30 * 60 * 1000;

export class Studio extends DurableObject<Env> {
  private starting: Promise<void> | null = null;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    if (ctx.container!.running) {
      ctx.blockConcurrencyWhile(() => ctx.container!.setInactivityTimeout(IDLE_MS));
    }
  }

  private async ready(): Promise<void> {
    const c = this.ctx.container!;
    if (!c.running) {
      const env: Record<string, string> = {
        R2_ACCOUNT_ID: this.env.R2_ACCOUNT_ID,
        R2_BUCKET: this.env.R2_BUCKET,
        STUDIO_PUBLIC_URL: this.env.STUDIO_PUBLIC_URL,
      };
      for (const k of ["STUDIO_AI_PROVIDER", "STUDIO_AI_MODEL", "STUDIO_AI_KEY", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"] as const) {
        const v = this.env[k];
        if (v) env[k] = v;
      }
      c.start({ image: c.images.base, instance: "standard-1", enableInternet: true, env });
    }
    await c.setInactivityTimeout(IDLE_MS);
    for (let i = 0; i < 300; i++) {          // up to about a minute: the first start brings the data down from R2
      try {
        const r = await c.getTcpPort(PORT).fetch("http://container/api/health", { signal: AbortSignal.timeout(1000) });
        if (r.ok) return;
      } catch {
        /* not up yet */
      }
      await new Promise((res) => setTimeout(res, 200));
    }
    throw new Error("The Studio did not start in time.");
  }

  async fetch(request: Request): Promise<Response> {
    if (!this.starting) this.starting = this.ready().finally(() => { this.starting = null; });
    try {
      await this.starting;
    } catch {
      return new Response("Saracen Bridge Studio is starting. Please refresh in a moment.", { status: 503, headers: { "retry-after": "5" } });
    }
    const url = new URL(request.url);
    const host = url.host;
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    forwarded.headers.set("x-forwarded-host", host);
    forwarded.headers.set("x-forwarded-proto", "https");
    const ip = request.headers.get("cf-connecting-ip");
    if (ip) forwarded.headers.set("x-forwarded-for", ip);
    return this.ctx.container!.getTcpPort(PORT).fetch(forwarded);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const h = new Headers(request.headers);
    h.delete(RESET_HEADER);                     // only this Worker sets it, and only after the code matched
    const clean = new Request(request, { headers: h });
    let onward: Request = clean;
    if (new URL(request.url).pathname === RESET_PATH) {
      if (request.method !== "POST") return refuse(405, "Use the form on the sign-in page.");
      const checked = await resetRequest(clean, env);
      if (checked instanceof Response) return checked;
      onward = checked;
    }
    return env.STUDIO.getByName("studio").fetch(onward);
  },
} satisfies ExportedHandler<Env>;
