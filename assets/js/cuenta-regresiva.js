// SELVA VIVA DIGITAL — cuenta regresiva en la cabecera, entre el logo y el menú.
// Para cambiarla, edita la lista EVENTOS (hora de Ecuador, -05:00). Muestra el
// primer evento que aún no llega; cuando pasa, salta solo al siguiente.
(function () {
  const EVENTOS = [
    { titulo: 'Año Nuevo 2027', fecha: '2027-01-01T00:00:00-05:00' },
    { titulo: 'Posesión de autoridades', fecha: '2027-05-14T00:00:00-05:00' }
  ];

  const barra = document.querySelector('.nav .contenedor');
  const menu = barra && barra.querySelector('.nav__links');
  const siguiente = () => EVENTOS.find((e) => Date.parse(e.fecha) > Date.now());
  if (!menu || !siguiente()) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
  .nav .contenedor { max-width: 1500px; }
  .cuenta { display: flex; align-items: center; gap: 14px; line-height: 1.15; padding: 6px 8px 6px 16px; border-radius: 14px;
    background: linear-gradient(135deg, #06142e, #0d3b33); box-shadow: 0 4px 14px rgba(6, 20, 46, .25); color: #fff; }
  .cuenta[hidden] { display: none; }
  .cuenta__texto { display: flex; flex-direction: column; gap: 2px; white-space: nowrap; }
  .cuenta__texto strong { font-size: .92rem; font-weight: 800; }
  .cuenta__texto span { font-size: .68rem; font-weight: 600; color: #cfe3da; }
  .cuenta__cajas { display: flex; gap: 5px; }
  .cuenta__caja { min-width: 46px; padding: 4px 4px 3px; border-radius: 8px; border: 1px solid rgba(255, 214, 107, .5);
    background: rgba(255, 255, 255, .06); text-align: center; }
  .cuenta__caja b { display: block; font-size: 1.15rem; font-weight: 800; font-variant-numeric: tabular-nums; color: #ffd66b; }
  .cuenta__caja small { display: block; font-size: .56rem; font-weight: 700; text-transform: uppercase; }
  @media (max-width: 1299px) {
    .nav .contenedor { flex-wrap: wrap; row-gap: 6px; }
    .cuenta { order: 5; margin: 0 auto; }
  }
  @media (max-width: 900px) { .nav__links.abierto { order: 6; } }
  @media (max-width: 620px) {
    .cuenta { gap: 8px; padding: 4px 5px 4px 10px; }
    .cuenta__texto { white-space: normal; max-width: 92px; }
    .cuenta__texto strong { font-size: .76rem; }
    .cuenta__texto span { display: none; }
    .cuenta__caja { min-width: 40px; }
    .cuenta__caja b { font-size: 1rem; }
  }
  `;
  document.head.appendChild(estilo);

  const cuenta = document.createElement('div');
  cuenta.className = 'cuenta';
  cuenta.setAttribute('role', 'timer');
  cuenta.innerHTML = '<span class="cuenta__texto"><strong></strong><span>Cuenta regresiva · hora de Ecuador</span></span><span class="cuenta__cajas">' +
    ['Días', 'Horas', 'Min', 'Seg'].map((u) => `<span class="cuenta__caja"><b>00</b><small>${u}</small></span>`).join('') +
    '</span>';
  barra.insertBefore(cuenta, menu);

  const titulo = cuenta.querySelector('strong');
  const cifras = cuenta.querySelectorAll('b');
  let reloj;

  function actualizar() {
    const evento = siguiente();
    if (!evento) { cuenta.hidden = true; clearInterval(reloj); return; }
    const s = Math.floor((Date.parse(evento.fecha) - Date.now()) / 1000);
    titulo.textContent = evento.titulo;
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
      .forEach((v, i) => { cifras[i].textContent = String(v).padStart(2, '0'); });
  }
  actualizar();
  reloj = setInterval(actualizar, 1000);
})();
