// Responde el video por pedazos (peticiones "Range"), como lo exige Safari.
// Solo atiende las rutas de "run_worker_first" en wrangler.jsonc; el resto
// del sitio lo sirve Cloudflare directo desde public/.

export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 200 || !res.body) return res;

    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');

    const range = request.headers.get('Range');
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m || (m[1] === '' && m[2] === '')) {
      // Sin pedazo pedido: se manda el archivo completo, tal cual.
      return new Response(res.body, { status: 200, headers });
    }

    // Cloudflare no entrega el tamaño del archivo, así que se lee completo
    // (el video pesa ~12 MB) y se recorta el pedazo pedido.
    const file = await res.arrayBuffer();
    const size = file.byteLength;

    let start, end;
    if (m[1] === '') {
      // "bytes=-N": los últimos N bytes
      start = Math.max(size - Number(m[2]), 0);
      end = size - 1;
    } else {
      start = Number(m[1]);
      end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
    }

    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }

    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    const body = request.method === 'HEAD' ? null : new Uint8Array(file, start, end - start + 1);
    return new Response(body, { status: 206, headers });
  },
};
