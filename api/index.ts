import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../server/app.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

const app = createApiApp();

type VercelRequest = IncomingMessage & {
  body?: unknown;
  _body?: boolean;
};

export default function handler(req: VercelRequest, res: ServerResponse) {
  const rawUrl = req.url || '/api';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const cleanPath = rewrittenPath.replace(/^\/+/, '');
    const query = parsed.searchParams.toString();
    req.url = `/api/${cleanPath}${query ? `?${query}` : ''}`;
  } else if (parsed.pathname === '/api/index') {
    const query = parsed.searchParams.toString();
    req.url = `/api${query ? `?${query}` : ''}`;
  }

  // Guard against Express body-parser hanging if Vercel runtime pre-parsed req.body
  if (req.body !== undefined && !req._body) {
    req._body = true;
  }

  return app(req as never, res as never);
}
