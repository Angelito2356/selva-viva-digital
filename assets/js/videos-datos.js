// SELVA VIVA DIGITAL — videos-datos.js
// Une las entrevistas detectadas en YouTube (/api/videos) con las anotadas a
// mano en assets/data/voces.json. Si algo falla, queda lo que sí se pudo cargar.

window.SelvaVideos = (() => {
  let promesa;

  async function leer(ruta) {
    try {
      const r = await fetch(ruta, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
      return r.ok ? await r.json() : null;
    } catch (e) {
      return null;
    }
  }

  async function cargar() {
    const [auto, manual] = await Promise.all([leer('/api/videos'), leer('assets/data/voces.json')]);
    const porId = new Map();
    // Lo escrito a mano en voces.json tiene prioridad sobre el título de YouTube.
    [...(auto?.voces || []), ...(Array.isArray(manual) ? manual : [])]
      .filter((ep) => ep && ep.id)
      .forEach((ep) => porId.set(ep.id, ep));
    const recientes = (a, b) => String(b.fecha).localeCompare(String(a.fecha));
    return {
      voces: [...porId.values()].sort(recientes),
      reportes: (auto?.reportes || []).filter((ep) => !porId.has(ep.id))
    };
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  return { cargar: () => (promesa ||= cargar()), esc };
})();
