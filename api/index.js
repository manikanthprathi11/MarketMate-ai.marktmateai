import app from '../server.js';
import { initDb } from '../server/db.js';

export default async function handler(req, res) {
  // Reconstruct rewritten /api/<path> URL when invoked via vercel.json rewrite
  const rawUrl = req.url || '/api/health';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('path');
    const remainingQuery = parsed.searchParams.toString();
    const normalizedPath = rewrittenPath.replace(/^\/+/, '');
    req.url = `/api/${normalizedPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
  } else if (!rawUrl.startsWith('/api')) {
    req.url = `/api${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
  }

  await initDb();
  return app(req, res);
}
