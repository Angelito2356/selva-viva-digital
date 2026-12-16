// SELVA VIVA DIGITAL — decoración navideña (fondo, rama con luces, luciérnagas, gorrito y saludo).
// Se quita sola el 7 de enero de 2027. Para quitarla antes, borra la línea
// <script src="assets/js/navidad.js"> de las páginas.
(function () {
  if (Date.now() >= Date.parse('2027-01-07T00:00:00-05:00')) return;

  const css = `
  .nav__marca { position: relative; }
  .navidad-gorro { position: absolute; left: -13px; top: -7px; width: 30px; transform: rotate(-24deg); pointer-events: none; }
  .navidad-luces { position: absolute; left: 0; right: 0; top: 100%; height: 20px; display: flex; justify-content: space-around;
    overflow: hidden; pointer-events: none; }
  .navidad-luces::before { content: ""; position: absolute; left: 0; right: 0; top: 2px; border-top: 1.5px solid #0d3b33; }
  .navidad-luces i { position: relative; top: 4px; width: 8px; height: 12px; border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%;
    background: var(--c); box-shadow: 0 0 9px 2px var(--c); animation: navidad-titilar 2.4s ease-in-out infinite; }
  @keyframes navidad-titilar { 50% { opacity: .4; box-shadow: none; } }
  .hero-video, .sobre-franja { background: transparent; }
  .hero-video__texto p { color: #243f38; }
  body::before { content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: .2;
    background: url("assets/img/navidad-fondo.webp") center / cover no-repeat; }
  .navidad-saludo { display: flex; align-items: center; justify-content: center; min-height: 96px; padding: 22px 16px 8px; text-align: center;
    color: #fff; font-weight: 800; font-size: 1.15rem; text-shadow: 0 2px 6px rgba(0, 0, 0, .9);
    background: url("assets/img/navidad-rama.webp") left top / auto 100% no-repeat,
      url("assets/img/navidad-rama-der.webp") right top / auto 100% no-repeat, #2b211c; }
  @media (max-width: 700px) {
    body::before { background-position: left center; }
    .navidad-saludo { font-size: .98rem; padding-left: 44px; padding-right: 44px;
      background-size: auto 100%, auto 70%, auto; }
  }
  .navidad-luciernaga { position: fixed; z-index: 80; width: 5px; height: 5px; border-radius: 50%; background: #ffe27a;
    box-shadow: 0 0 10px 4px rgba(255, 210, 70, .65); pointer-events: none; opacity: 0; animation: navidad-volar var(--t) ease-in-out infinite; }
  @keyframes navidad-volar { 0%, 100% { opacity: 0; transform: translate(0, 0); } 25% { opacity: .9; }
    50% { opacity: .2; transform: translate(34px, -46px); } 75% { opacity: .9; transform: translate(-22px, -20px); } }
  @media (prefers-reduced-motion: reduce) { .navidad-luces i { animation: none; } .navidad-luciernaga { display: none; } }
  `;
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.appendChild(estilo);

  const crear = (etiqueta, clase) => {
    const el = document.createElement(etiqueta);
    el.className = clase;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };

  const nav = document.querySelector('.nav');
  if (nav) {
    const luces = crear('div', 'navidad-luces');
    const colores = ['#e5484d', '#f2b33d', '#2db35a', '#44c6c0'];
    const total = Math.max(12, Math.round(window.innerWidth / 42));
    for (let i = 0; i < total; i++) {
      const foco = document.createElement('i');
      foco.style.setProperty('--c', colores[i % colores.length]);
      foco.style.animationDelay = (i % 4) * 0.6 + 's';
      luces.appendChild(foco);
    }
    nav.appendChild(luces);

    const saludo = document.createElement('div');
    saludo.className = 'navidad-saludo';
    saludo.textContent = '¡Feliz Navidad desde el corazón de la Amazonía!';
    nav.after(saludo);
  }

  const marca = document.querySelector('.nav__marca');
  if (marca) {
    marca.insertAdjacentHTML('beforeend',
      '<svg class="navidad-gorro" viewBox="0 0 40 32" aria-hidden="true"><path d="M5 25C7 11 17 3 27 5c6 1 9 7 9 13-4-5-7-5-9-4l4 11z" fill="#c92a32"/><rect x="2" y="23" width="32" height="7" rx="3.5" fill="#fff" stroke="#d3e1d9"/><circle cx="35" cy="19" r="4.5" fill="#fff" stroke="#d3e1d9"/></svg>');
  }

  for (let i = 0; i < 9; i++) {
    const bicho = crear('span', 'navidad-luciernaga');
    bicho.style.left = Math.random() * 94 + 'vw';
    bicho.style.top = 15 + Math.random() * 80 + 'vh';
    bicho.style.setProperty('--t', 6 + Math.random() * 7 + 's');
    bicho.style.animationDelay = -Math.random() * 10 + 's';
    document.body.appendChild(bicho);
  }
})();
