import healthHandler from '../../api/health.js';
import moviesHandler from '../../api/movies.js';
import movieDetailHandler from '../../api/movie-detail.js';
import aiRecommendHandler from '../../api/ai-recommend.js';
import type { ApiRequest, ApiResponse } from '../../api/_lib/http.js';

const HANDLERS: Record<
  string,
  (req: ApiRequest, res: ApiResponse) => Promise<void>
> = {
  '/api/health': healthHandler,
  '/api/movies': moviesHandler,
  '/api/movie-detail': movieDetailHandler,
  '/api/ai-recommend': aiRecommendHandler,
};

/**
 * Netlify Functions v2 adapter so FeelFrame deploys seamlessly on BOTH Vercel and Netlify.
 */
export default async function handler(webReq: Request): Promise<Response> {
  const parsed = new URL(webReq.url);
  const routeHandler = HANDLERS[parsed.pathname];

  if (!routeHandler) {
    return new Response(
      JSON.stringify({
        errorCode: 'api_route_unreachable',
        error: `ไม่พบเส้นทาง API: ${parsed.pathname}`,
      }),
      {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }

  const query: Record<string, string> = {};
  parsed.searchParams.forEach((val, key) => {
    query[key] = val;
  });

  const headersObj: Record<string, string> = {};
  webReq.headers.forEach((val, key) => {
    headersObj[key] = val;
  });

  let rawBody: string | undefined;
  if (webReq.method === 'POST' || webReq.method === 'PUT' || webReq.method === 'PATCH') {
    rawBody = await webReq.text();
  }

  let statusCode = 200;
  const resHeaders = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
  });
  let bodyText = '';

  const apiReq: ApiRequest = {
    method: webReq.method,
    query,
    headers: headersObj,
    body: rawBody,
  };

  const apiRes: ApiResponse = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    setHeader(name: string, value: string) {
      resHeaders.set(name, value);
    },
    json(payload: unknown) {
      bodyText = JSON.stringify(payload);
    },
    end() {
      // No-op on Web Response builder
    },
  };

  await routeHandler(apiReq, apiRes);

  return new Response(bodyText, {
    status: statusCode,
    headers: resHeaders,
  });
}

export const config = {
  path: '/api/*',
};
