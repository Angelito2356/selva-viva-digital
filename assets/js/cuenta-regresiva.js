// SELVA VIVA DIGITAL — cuenta regresiva en la cabecera, entre el logo y el menú.
// Para cambiarla, edita la lista EVENTOS (hora de Ecuador, -05:00). Muestra el
// primer evento que aún no llega; cuando pasa, salta solo al siguiente.
(function () {
  const EVENTOS = [
    { titulo: 'Para el Año Nuevo 2027', fecha: '2027-01-01T00:00:00-05:00' },
    { titulo: 'Para la posesión de autoridades electas', fecha: '2027-05-14T00:00:00-05:00' }
  ];

  const barra = document.querySelector('.nav .contenedor');
  const menu = barra && barra.querySelector('.nav__links');
  const siguiente = () => EVENTOS.find((e) => Date.parse(e.fecha) > Date.now());
  if (!menu || !siguiente()) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
  .nav .contenedor { max-width: 1500px; }
  .cuenta { display: flex; flex-direction: column; align-items: center; gap: 3px; line-height: 1; }
  .cuenta[hidden] { display: none; }
  .cuenta__titulo { font-size: .68rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--selva); text-align: center; }
  .cuenta__cajas { display: flex; gap: 5px; }
  .cuenta__caja { min-width: 46px; padding: 4px 5px 3px; border-radius: 8px; background: var(--selva); color: #fff; text-align: center; }
  .cuenta__caja b { display: block; font-size: 1.1rem; font-weight: 800; font-variant-numeric: tabular-nums; color: #ffd66b; }
  .cuenta__caja small { display: block; margin-top: 2px; font-size: .56rem; font-weight: 700; text-transform: uppercase; }
  @media (max-width: 1239px) {
    .nav .contenedor { flex-wrap: wrap; row-gap: 6px; }
    .cuenta { order: 5; flex-basis: 100%; }
  }
  @media (max-width: 900px) { .nav__links.abierto { order: 6; } }
  `;
  document.head.appendChild(estilo);

  const cuenta = document.createElement('div');
  cuenta.className = 'cuenta';
  cuenta.setAttribute('role', 'timer');
  cuenta.innerHTML = '<span class="cuenta__titulo"></span><span class="cuenta__cajas">' +
    ['Días', 'Horas', 'Min', 'Seg'].map((u) => `<span class="cuenta__caja"><b>00</b><small>${u}</small></span>`).join('') +
    '</span>';
  barra.insertBefore(cuenta, menu);

  const titulo = cuenta.querySelector('.cuenta__titulo');
  const cifras = cuenta.querySelectorAll('b');
  let reloj;

  function actualizar() {
    const evento = siguiente();
    if (!evento) { cuenta.hidden = true; clearInterval(reloj); return; }
    const s = Math.floor((Date.parse(evento.fecha) - Date.now()) / 1000);
    titulo.textContent = 'Faltan ' + evento.titulo.charAt(0).toLowerCase() + evento.titulo.slice(1);
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
      .forEach((v, i) => { cifras[i].textContent = String(v).padStart(2, '0'); });
  }
  actualizar();
  reloj = setInterval(actualizar, 1000);
})();
