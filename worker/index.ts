import handler from 'vinext/server/fetch-handler';
import portableReader from '../src/generated/portable.html?raw';

// Preserve direct links and the reader if server rendering fails after dispatch.
function readerRoute(pathname: string) {
  return pathname === '/' || /^(?:\/biblioteca|\/pratica|\/cientifica)(?:\/|$)/.test(pathname);
}

function readerResponse() {
  return new Response(portableReader, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  } });
}

export default {
  async fetch(request: Request, env: Parameters<typeof handler.fetch>[1], ctx: Parameters<typeof handler.fetch>[2]) {
    const pathname = new URL(request.url).pathname;
    // Serve the self-contained reader through the same private site boundary.
    if ((request.method === 'GET' || request.method === 'HEAD') && pathname === '/leitor') {
      const response = readerResponse();
      return request.method === 'HEAD' ? new Response(null, { headers: response.headers }) : response;
    }
    if (request.method !== 'GET' || !readerRoute(pathname)) return handler.fetch(request, env, ctx);
    try {
      const response = await handler.fetch(request, env, ctx);
      return response.status >= 500 ? readerResponse() : response;
    } catch (error) {
      console.error('MedStudy Hub: falha na renderização', error);
      return readerResponse();
    }
  },
};
