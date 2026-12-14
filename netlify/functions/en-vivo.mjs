// SELVA VIVA DIGITAL — detección automática de transmisión en vivo.
// Responde en /api/en-vivo preguntando a YouTube si el canal está transmitiendo.
// La clave se guarda en Netlify (variable YOUTUBE_API_KEY), nunca en el código.
// La respuesta se guarda 60 s en la red de Netlify: aunque haya muchas visitas,
// YouTube se consulta como máximo alrededor de una vez por minuto (2 unidades).

// Lista "videos subidos" del canal: el ID del canal cambiando "UC" por "UU".
const LISTA_SUBIDAS = 'UUrkN4gAW2N1bmli0_ZdYVhg';
const API = 'https://www.googleapis.com/youtube/v3';

const responder = (datos) =>
  new Response(JSON.stringify(datos), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, durable, max-age=60, stale-while-revalidate=30'
    }
  });

async function consultar(ruta, parametros) {
  const r = await fetch(`${API}/${ruta}?${new URLSearchParams(parametros)}`, {
    signal: AbortSignal.timeout(6000)
  });
  if (!r.ok) throw new Error(`YouTube ${ruta}: ${r.status}`);
  return r.json();
}

export default async () => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return responder({ live: false, estado: 'sin-clave' });

  try {
    const lista = await consultar('playlistItems', {
      part: 'contentDetails', playlistId: LISTA_SUBIDAS, maxResults: '15', key
    });
    const ids = (lista.items || []).map((i) => i.contentDetails.videoId);
    if (!ids.length) return responder({ live: false, estado: 'ok' });

    const videos = await consultar('videos', { part: 'snippet', id: ids.join(','), key });
    const vivo = (videos.items || []).find((v) => v.snippet.liveBroadcastContent === 'live');

    return responder(
      vivo
        ? { live: true, estado: 'ok', titulo: vivo.snippet.title, videoId: vivo.id }
        : { live: false, estado: 'ok' }
    );
  } catch (e) {
    console.error(e.message);
    return responder({ live: false, estado: 'error' });
  }
};

export const config = { path: '/api/en-vivo' };
