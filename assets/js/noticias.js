// SELVA VIVA DIGITAL — noticias.js
// Carga assets/data/noticias.json y construye: ticker, héroe "Lo último",
// secciones de portada organizadas por FORMATO, página de archivo con
// filtros por formato, y página de reportaje individual.
//
// Nota para Angel: este archivo usa fetch(), por lo que el sitio necesita
// servirse por http (Netlify, o Live Server / npx serve en local).
// Abrir index.html con doble clic (file://) bloquea la carga del JSON.

const RUTA_DATOS = 'assets/data/noticias.json';

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

// Orden y títulos de las secciones por formato en portada y archivo.
const FORMATOS_ORDEN = ['Reportaje', 'Entrevista', 'Cobertura', 'Noticia Local', 'Producción Audiovisual', 'Reporte en vivo', 'Ecuador', 'Mundo'];

// Secciones que siempre aparecen en los filtros, aunque todavía no tengan notas.
// Para publicar en ellas: "formato": "Ecuador" o "Mundo" en noticias.json.
const SECCIONES_FIJAS = ['Ecuador', 'Mundo'];
const FORMATO_TITULO = {
  'Reportaje': 'Reportajes',
  'Entrevista': 'Entrevistas',
  'Cobertura': 'Coberturas',
  'Noticia Local': 'Noticias Locales',
  'Producción Audiovisual': 'Producción Audiovisual',
  'Reporte en vivo': 'Reportes en vivo',
  'Ecuador': 'Ecuador',
  'Mundo': 'Mundo'
};
const FORMATO_SLUG = {
  'Reportaje': 'reportaje',
  'Entrevista': 'entrevista',
  'Cobertura': 'cobertura',
  'Noticia Local': 'noticia-local',
  'Producción Audiovisual': 'produccion-audiovisual'
};

function formatearFecha(iso) {
  const [anio, mes, dia] = iso.split('-').map(Number);
  return `${dia} de ${MESES[mes - 1]} de ${anio}`;
}

async function obtenerNoticias() {
  try {
    const res = await fetch(RUTA_DATOS, { cache: 'no-cache' });
    if (!res.ok) throw new Error('No se pudo cargar noticias.json');
    const datos = await res.json();
    return datos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  } catch (err) {
    console.error('Selva Viva Digital — error al cargar noticias:', err);
    return [];
  }
}

/**
 * Genera el HTML de una tarjeta de noticia.
 * media:true  -> tarjeta con imagen (usada en archivo.html y relacionadas)
 * media:false -> tarjeta compacta sin imagen (usada en secciones de portada)
 */
function tarjetaHTML(n, { media = true } = {}) {
  // Si la nota trae "enlaceExterno" (p. ej. un video de YouTube), la tarjeta
  // va directo a ese enlace y usa "imagen" como miniatura.
  const externo = Boolean(n.enlaceExterno);
  const href = externo ? n.enlaceExterno : `reportaje.html?id=${n.id}`;
  const abrir = externo ? ' target="_blank" rel="noopener"' : '';
  const mediaHTML = media
    ? `
      <a class="tarjeta__media${n.imagenCompleta ? ' tarjeta__media--completa' : ''}" href="${href}"${abrir}>
        ${n.video && !externo
          ? `<img src="https://i.ytimg.com/vi/${n.video}/hqdefault.jpg" alt="${n.titulo}" loading="lazy" onerror="this.onerror=null;this.src='${n.imagen}'">`
          : `<img src="${n.imagen}" alt="${n.titulo}" loading="lazy">`}
      </a>`
    : '';

  return `
    <article class="tarjeta">
      ${mediaHTML}
      <div class="tarjeta__cuerpo">
        <span class="etiqueta etiqueta--${n.colorFormato}">${n.formato}</span>
        <h3><a href="${href}"${abrir}>${n.titulo}</a></h3>
        <p class="tarjeta__resumen">${n.resumen}</p>
        <p class="tarjeta__meta">${formatearFecha(n.fecha)} · ${n.autor}</p>
      </div>
    </article>
  `;
}

function iniciarTicker(noticias) {
  const texto = document.querySelector('[data-ticker]');
  if (!texto || noticias.length === 0) return;

  const enlace = (n) => n.enlaceExterno || `reportaje.html?id=${n.id}`;
  const abrir = (n) => (n.enlaceExterno ? ' target="_blank" rel="noopener"' : '');
  const grupo = noticias
    .slice(0, 10)
    .map(
      (n) =>
        `<span class="ticker__item"><span class="ticker__tipo">${n.formato}:</span> <a href="${enlace(n)}"${abrir(n)}>${n.titulo}</a></span>`
    )
    .join('');

  // El contenido va dos veces para que el desplazamiento no tenga saltos.
  texto.innerHTML = `<span class="ticker__carril"><span class="ticker__grupo">${grupo}</span><span class="ticker__grupo" aria-hidden="true">${grupo}</span></span>`;
  const carril = texto.querySelector('.ticker__carril');
  carril.lastElementChild.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));

  // Velocidad cómoda de lectura: ~55 px/s en escritorio y ~42 px/s en celular.
  const ajustarVelocidad = () => {
    const ancho = carril.firstElementChild.getBoundingClientRect().width;
    const pxPorSegundo = window.matchMedia('(max-width: 560px)').matches ? 42 : 55;
    carril.style.setProperty('--ticker-duracion', `${Math.max(25, Math.round(ancho / pxPorSegundo))}s`);
  };
  ajustarVelocidad();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarVelocidad);
}

/**
 * Portada: rellena el bloque "Lo último" (destacada) y las secciones
 * agrupadas por formato debajo del video del héroe.
 */
function iniciarInicio(noticias) {
  const destacadaEl = document.querySelector('[data-destacada]');
  const seccionesEl = document.querySelector('[data-secciones-formato]');
  if (!destacadaEl && !seccionesEl) return;
  if (noticias.length === 0) return;

  const destacada = noticias.find((n) => n.destacada) || noticias[0];

  if (destacadaEl) {
    const enlaceNota = `reportaje.html?id=${destacada.id}`;
    // Si la nota trae un video de YouTube, la portada muestra su miniatura con botón de reproducir.
    const media = destacada.video
      ? `<a class="destacada__media destacada__media--video" href="${enlaceNota}" aria-label="Ver el reportaje en video: ${destacada.titulo}">
          <img src="https://i.ytimg.com/vi/${destacada.video}/maxresdefault.jpg" alt="${destacada.titulo}"
               onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${destacada.video}/hqdefault.jpg'">
          <span class="play-badge" aria-hidden="true"></span>
          <span class="destacada__chip">Reportaje en video</span>
        </a>`
      : `<a class="destacada__media" href="${enlaceNota}">
          <img src="${destacada.imagen}" alt="${destacada.titulo}">
        </a>`;
    const botonVideo = destacada.video
      ? `<a class="btn btn-fantasma" href="https://youtu.be/${destacada.video}" target="_blank" rel="noopener">▶ Ver en YouTube</a>`
      : '';

    destacadaEl.innerHTML = `
      <div class="seccion-canal__cabecera">
        <div class="seccion-canal__titulo"><h2>Lo último</h2></div>
      </div>
      <article class="destacada">
        ${media}
        <div class="destacada__cuerpo">
          <span class="etiqueta etiqueta--${destacada.colorFormato}">${destacada.formato}</span>
          <h2><a href="${enlaceNota}">${destacada.titulo}</a></h2>
          <p>${destacada.resumen}</p>
          <p class="destacada__meta">${formatearFecha(destacada.fecha)} · ${destacada.autor}</p>
          <div class="destacada__acciones">
            <a class="btn btn-primario" href="${enlaceNota}">Leer reportaje completo</a>
            ${botonVideo}
          </div>
        </div>
      </article>
    `;
  }

  if (seccionesEl) {
    // Una sola cuadrícula con el resto de las notas (hasta 6), cada una con su
    // etiqueta de formato. Con pocas notas se ve completa; al crecer, se llena sola.
    const otras = noticias.filter((n) => n.id !== destacada.id);
    const resto = otras.filter((n) => !SECCIONES_FIJAS.includes(n.formato)).slice(0, 6);

    // Ecuador y Mundo: cada una con su bloque, que aparece cuando tiene notas.
    const bloquesFijos = SECCIONES_FIJAS.map((seccion) => {
      const lista = otras.filter((n) => n.formato === seccion).slice(0, 3);
      if (!lista.length) return '';
      return `
        <section class="seccion-canal contenedor" id="${seccion.toLowerCase()}">
          <div class="seccion-canal__cabecera">
            <div class="seccion-canal__titulo"><h2>${seccion}</h2></div>
            <a class="ver-todas" href="noticias.html?formato=${seccion}">Ver todas →</a>
          </div>
          <div class="grid-tarjetas">${lista.map((n) => tarjetaHTML(n, { media: true })).join('')}</div>
        </section>
      `;
    }).join('');

    seccionesEl.innerHTML = resto.length
      ? `
        <section class="seccion-canal contenedor" id="mas-noticias">
          <div class="seccion-canal__cabecera">
            <div class="seccion-canal__titulo"><h2>Más noticias</h2></div>
            <a class="ver-todas" href="noticias.html">Ver todas →</a>
          </div>
          <div class="grid-tarjetas">${resto.map((n) => tarjetaHTML(n, { media: true })).join('')}</div>
        </section>
      `
      : '';
    seccionesEl.innerHTML += bloquesFijos;
  }
}

/**
 * Página de archivo (noticias.html): filtros por formato + grid con imagen.
 * Soporta preselección vía ?formato=Reportaje en la URL (usado por los
 * enlaces "Ver todas →" de la portada).
 */
function iniciarPaginaNoticias(noticias) {
  const gridEl = document.querySelector('[data-grid-noticias]');
  const filtrosEl = document.querySelector('[data-filtros]');
  if (!gridEl || !filtrosEl) return;

  if (noticias.length === 0) {
    gridEl.innerHTML = '<p class="estado-vacio">Todavía no hay noticias publicadas. Vuelve pronto.</p>';
    return;
  }

  const formatosPresentes = FORMATOS_ORDEN.filter((f) => SECCIONES_FIJAS.includes(f) || noticias.some((n) => n.formato === f));
  const params = new URLSearchParams(window.location.search);
  const formatoParam = params.get('formato');
  const formatoInicial = formatoParam && formatosPresentes.includes(formatoParam) ? formatoParam : 'Todas';

  const opciones = ['Todas', ...formatosPresentes];

  filtrosEl.innerHTML = opciones
    .map(
      (f) =>
        `<button class="filtro-btn" type="button" data-formato="${f}" aria-pressed="${f === formatoInicial}">${
          f === 'Todas' ? 'Todas' : FORMATO_TITULO[f]
        }</button>`
    )
    .join('');

  function render(formato) {
    const lista = formato === 'Todas' ? noticias : noticias.filter((n) => n.formato === formato);
    gridEl.innerHTML = lista.length
      ? lista.map((n) => tarjetaHTML(n, { media: true })).join('')
      : `<p class="estado-vacio">${SECCIONES_FIJAS.includes(formato) ? `Muy pronto publicaremos noticias en la sección ${formato}.` : 'No hay noticias en este formato todavía.'}</p>`;
  }

  filtrosEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.filtro-btn');
    if (!btn) return;
    filtrosEl.querySelectorAll('.filtro-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    btn.setAttribute('aria-pressed', 'true');
    render(btn.dataset.formato);
  });

  render(formatoInicial);
}

/**
 * Página de reportaje individual. Si la noticia trae un ID de video de
 * YouTube en el campo "video", se muestra el video embebido; si no,
 * se muestra la imagen (compatibilidad con las noticias actuales).
 */
function iniciarReportaje(noticias) {
  const contenedor = document.querySelector('[data-articulo]');
  if (!contenedor) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const noticia = noticias.find((n) => n.id === id);

  if (!noticia) {
    contenedor.innerHTML = `
      <div class="no-encontrado">
        <h1>No encontramos ese reportaje</h1>
        <p>Puede que el enlace esté incompleto o la noticia ya no esté disponible.</p>
        <a class="btn btn-primario" href="noticias.html">Ver todas las noticias</a>
      </div>
    `;
    document.title = 'Reportaje no encontrado · Selva Viva Digital';
    return;
  }

  document.title = `${noticia.titulo} · Selva Viva Digital`;

  const mediaHTML = noticia.video
    ? `<div class="video-wrapper"><iframe src="https://www.youtube-nocookie.com/embed/${noticia.video}" title="${noticia.titulo}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`
    : noticia.enlaceVideo
      ? `<a class="articulo-hero__enlace" href="${noticia.enlaceVideo}" target="_blank" rel="noopener" aria-label="Ver el video en Facebook"><img src="${noticia.imagen}" alt="${noticia.titulo}"><span class="play-badge" aria-hidden="true"></span><span class="destacada__chip">Ver video en Facebook</span></a>`
      : `<img src="${noticia.imagen}" alt="${noticia.titulo}">`;

  contenedor.innerHTML = `
    <div class="articulo-hero__cabecera">
      <span class="etiqueta etiqueta--${noticia.colorFormato}">${noticia.formato}</span>
      <h1>${noticia.titulo}</h1>
      <p class="articulo-hero__meta">
        <span>${formatearFecha(noticia.fecha)}</span>
        <span>${noticia.autor}</span>
      </p>
    </div>
    <div class="articulo-hero__media${noticia.imagenCompleta ? ' articulo-hero__media--completa' : ''}">${mediaHTML}</div>
  `;

  const cuerpoEl = document.querySelector('[data-articulo-cuerpo]');
  if (cuerpoEl) {
    cuerpoEl.innerHTML = `
      <div class="articulo__cuerpo">
        ${noticia.cuerpo.map((p) => `<p>${p}</p>`).join('')}
      </div>
      ${noticia.fuente ? `<p>Fuente: <a href="${noticia.fuente.url}" target="_blank" rel="noopener">${noticia.fuente.nombre}</a></p>` : ''}
      ${noticia.enlaceVideo ? `<p class="articulo__video-cta"><a class="btn btn-primario" href="${noticia.enlaceVideo}" target="_blank" rel="noopener">Ver video en Facebook</a></p>` : ''}
      <div class="compartir">
        <span>Compartir:</span>
        <a target="_blank" rel="noopener" href="https://api.whatsapp.com/send?text=${encodeURIComponent(noticia.titulo + ' - ' + window.location.href)}">WhatsApp</a>
        <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}">Facebook</a>
        <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(noticia.titulo)}">X</a>
      </div>
    `;
  }

  const relacionadasEl = document.querySelector('[data-relacionadas]');
  if (relacionadasEl) {
    const relacionadas = noticias
      .filter((n) => n.id !== noticia.id)
      .sort((a, b) => (a.formato === noticia.formato ? -1 : 1))
      .slice(0, 3);
    relacionadasEl.innerHTML = `
      <h2>Más noticias</h2>
      <div class="grid-tarjetas">${relacionadas.map((n) => tarjetaHTML(n, { media: true })).join('')}</div>
    `;
  }
}

/**
 * Entrevistas de "Voces de la Selva" y reportes en vivo (ver videos-datos.js),
 * convertidos en tarjetas. Si un video ya tiene nota en noticias.json, no se repite.
 */
async function obtenerTarjetasVideos(noticias) {
  const { voces, reportes } = await window.SelvaVideos.cargar();
  const yaEstan = new Set(noticias.map((n) => n.video).filter(Boolean));

  const tarjetas = (lista, datos) =>
    lista
      .filter((ep) => !yaEstan.has(ep.id))
      .map((ep) => ({
        ...datos,
        id: `video-${ep.id}`,
        titulo: window.SelvaVideos.esc(ep.titulo),
        imagen: `https://i.ytimg.com/vi/${ep.id}/hqdefault.jpg`,
        video: ep.id,
        enlaceExterno: `https://youtu.be/${ep.id}`,
        fecha: ep.fecha
      }));

  return [
    ...tarjetas(voces, {
      categoria: 'Voces de la Selva', colorCategoria: 'musgo', formato: 'Entrevista', colorFormato: 'lima',
      resumen: 'Programa Voces de la Selva. Mira la entrevista completa en nuestro canal de YouTube.',
      autor: 'Voces de la Selva · Selva Viva Digital'
    }),
    ...tarjetas(reportes, {
      categoria: 'En vivo', colorCategoria: 'musgo', formato: 'Reporte en vivo', colorFormato: 'rojo',
      resumen: 'Transmitido en vivo. Mira el reporte completo en nuestro canal de YouTube.',
      autor: 'Selva Viva Digital'
    })
  ];
}

/** Bloque "Reportes en vivo" (portada y página En Vivo). Se oculta si no hay ninguno. */
async function iniciarReportes(noticias) {
  const seccion = document.querySelector('[data-reportes]');
  if (!seccion) return;
  const reportes = (await obtenerTarjetasVideos(noticias))
    .filter((n) => n.formato === 'Reporte en vivo')
    .slice(0, 3);
  if (reportes.length === 0) return;
  seccion.querySelector('[data-reportes-grid]').innerHTML = reportes.map((n) => tarjetaHTML(n)).join('');
  seccion.hidden = false;
}

document.addEventListener('DOMContentLoaded', async () => {
  const noticias = await obtenerNoticias();
  iniciarTicker(noticias);
  iniciarInicio(noticias);
  iniciarReportaje(noticias);
  iniciarReportes(noticias);
  const videos = document.querySelector('[data-grid-noticias]') ? await obtenerTarjetasVideos(noticias) : [];
  iniciarPaginaNoticias([...noticias, ...videos].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
});
