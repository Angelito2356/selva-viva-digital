// SELVA VIVA DIGITAL — vista previa al compartir (WhatsApp, Facebook, X)
// WhatsApp y Facebook no ejecutan JavaScript: solo leen las etiquetas <meta>.
// Aquí se cambian por el título, resumen e imagen de la nota antes de entregar
// reportaje.html. Los datos salen de assets/data/noticias.json.

const esc = (t) =>
  String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async (request, context) => {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return;

  const datos = await fetch(new URL('/assets/data/noticias.json', url));
  if (!datos.ok) return;
  const nota = (await datos.json()).find((n) => n.id === id);
  if (!nota) return;

  // Siempre se pide la página completa, para poder reescribirla.
  const respuesta = await context.next(new Request(request.url, { headers: { accept: 'text/html' } }));
  if (!respuesta.ok || !(respuesta.headers.get('content-type') || '').includes('text/html')) return respuesta;

  // WhatsApp no muestra imágenes SVG: se usa la miniatura del video.
  let imagen = nota.imagen;
  if (!imagen || imagen.endsWith('.svg')) {
    imagen = nota.video
      ? `https://i.ytimg.com/vi/${nota.video}/hqdefault.jpg`
      : 'assets/img/og-selva-viva-v2.jpg';
  }
  imagen = new URL(imagen, `${url.origin}/`).href;

  const valores = {
    'og:title': nota.titulo,
    'og:description': nota.resumen,
    'og:url': `${url.origin}/reportaje.html?id=${encodeURIComponent(nota.id)}`,
    'og:image': imagen,
    'twitter:image': imagen
  };

  const html = (await respuesta.text())
    // Se quitan las etiquetas genéricas (incluido el tamaño de la imagen genérica).
    .replace(/<meta (?:property|name)="(?:og:(?:title|description|url|image)(?::\w+)?|twitter:image)"[^>]*>\s*/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(nota.titulo)} · Selva Viva Digital</title>`)
    .replace('</head>', () =>
      Object.entries(valores)
        .map(([k, v]) => `<meta ${k.startsWith('og:') ? 'property' : 'name'}="${k}" content="${esc(v)}">\n`)
        .join('') + '</head>'
    );

  const cabeceras = new Headers(respuesta.headers);
  cabeceras.delete('content-length');
  cabeceras.delete('etag');
  return new Response(html, { status: respuesta.status, headers: cabeceras });
};

// Si algo falla, se entrega la página normal.
export const config = { path: ['/reportaje.html', '/reportaje'], onError: 'bypass' };
