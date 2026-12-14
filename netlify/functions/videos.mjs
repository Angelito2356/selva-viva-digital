// SELVA VIVA DIGITAL — entrevistas y reportes automáticos desde YouTube.
// Responde en /api/videos. Usa la misma clave YOUTUBE_API_KEY de en-vivo.mjs.
// La respuesta se guarda 15 minutos en la red de Netlify.
//
// Cómo se clasifica cada video PÚBLICO del canal (según su TÍTULO):
//   · "Voces de la Selva" o "Momento Político"  -> sección Voces de la Selva
//   · "Reporte" o "Entrevista en vivo"          -> sección Reportes en vivo

const LISTA_SUBIDAS = 'UUrkN4gAW2N1bmli0_ZdYVhg';
const API = 'https://www.googleapis.com/youtube/v3';
const PAGINAS = 4; // revisa los últimos 200 videos del canal

const ES_VOCES = /voces de la selva|momento pol[ií]tico/i;
const ES_REPORTE = /\breportes?\b|entrevista en vivo/i;

const fechaEcuador = (iso) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil' }).format(new Date(iso));

const responder = (datos, segundos) =>
  new Response(JSON.stringify(datos), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': `public, durable, max-age=${segundos}, stale-while-revalidate=60`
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
  const vacio = { voces: [], reportes: [] };
  if (!key) return responder({ estado: 'sin-clave', ...vacio }, 60);

  try {
    const voces = [];
    const reportes = [];
    let pageToken = '';

    for (let i = 0; i < PAGINAS; i++) {
      const lista = await consultar('playlistItems', {
        part: 'contentDetails', playlistId: LISTA_SUBIDAS, maxResults: '50', key,
        ...(pageToken && { pageToken })
      });
      const ids = (lista.items || []).map((v) => v.contentDetails.videoId);
      if (!ids.length) break;

      const videos = await consultar('videos', {
        part: 'snippet,liveStreamingDetails', id: ids.join(','), key
      });
      for (const v of videos.items || []) {
        // Las transmisiones programadas o en curso las maneja el aviso "EN VIVO".
        if (v.snippet.liveBroadcastContent !== 'none') continue;
        const titulo = v.snippet.title;
        const destino = ES_VOCES.test(titulo) ? voces : ES_REPORTE.test(titulo) ? reportes : null;
        if (!destino) continue;
        const inicio = v.liveStreamingDetails?.actualStartTime || v.snippet.publishedAt;
        destino.push({ id: v.id, titulo, fecha: fechaEcuador(inicio) });
      }

      pageToken = lista.nextPageToken;
      if (!pageToken) break;
    }

    const recientes = (a, b) => b.fecha.localeCompare(a.fecha);
    return responder({ estado: 'ok', voces: voces.sort(recientes), reportes: reportes.sort(recientes) }, 900);
  } catch (e) {
    console.error(e.message);
    return responder({ estado: 'error', ...vacio }, 60);
  }
};

export const config = { path: '/api/videos' };
