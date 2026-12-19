/**
 * Minimal typed interfaces compatible with Vercel Node Serverless Functions
 * so `/api/*` compiles cleanly with strict TypeScript and zero extra dependencies.
 */
export interface ApiRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(): void;
}

/**
 * Runtime-safe environment variable reader that avoids global `process`
 * redeclaration conflicts across Vercel, Netlify, and local TypeScript builds.
 */
export function getServerEnv(key: string): string | undefined {
  const g = globalThis as { process?: { env?: Record<string, string | undefined> } };
  return g.process?.env?.[key];
}

export function getQueryString(req: ApiRequest, key: string): string {
  const val = req.query[key];
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0].trim();
  return '';
}

export function getHeaderString(req: ApiRequest, key: string): string {
  const lower = key.toLowerCase();
  const val = req.headers[key] ?? req.headers[lower];
  if (typeof val === 'string') return val;
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  return '';
}

export function parseJsonBody(req: ApiRequest): Record<string, unknown> | null {
  if (!req.body) return null;
  if (typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed: unknown = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function sendJson(res: ApiResponse, statusCode: number, payload: unknown, cacheHeader?: string) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (cacheHeader) {
    res.setHeader('Cache-Control', cacheHeader);
  }
  res.status(statusCode).json(payload);
}

/** Fetch helper enforcing AbortController timeout on every external call */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Basic sliding-window in-memory rate limiter for `/api/ai-recommend`.
 * หมายเหตุข้อจำกัด: บน Serverless (Vercel/Netlify) แต่ละ cold start หรือ instance
 * มีหน่วยความจำแยกจากกัน ตัวนับนี้จึงช่วยกันสแปมเบื้องต้นเท่านั้น หากใช้งานจริงระดับใหญ่
 * ควรเปลี่ยนไปใช้ distributed store เช่น Upstash Redis หรือ Vercel KV
 */
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(clientKey: string, maxRequests = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(clientKey) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(clientKey, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(clientKey, timestamps);
  // Prevent unbounded growth on long-lived dev processes
  if (rateBuckets.size > 1000) {
    const oldest = rateBuckets.keys().next().value;
    if (oldest) rateBuckets.delete(oldest);
  }
  return true;
}

export function getClientIp(req: ApiRequest): string {
  const fwd = getHeaderString(req, 'x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = getHeaderString(req, 'x-real-ip');
  return real.trim() || 'anonymous';
}
