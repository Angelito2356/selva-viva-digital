// SELVA VIVA DIGITAL — decoración de Año Nuevo 2027 (franja con fuegos artificiales, luces doradas y confeti).
// Se quita sola el 8 de enero de 2027. Para quitarla antes, borra la línea
// <script src="assets/js/anio-nuevo.js"> de las páginas.
(function () {
  if (Date.now() >= Date.parse('2027-01-08T00:00:00-05:00')) return;

  const css = `
  .anio-luces { position: absolute; left: 0; right: 0; top: 100%; height: 14px; display: flex; justify-content: space-around; pointer-events: none; }
  .anio-luces i { width: 7px; height: 7px; margin-top: 3px; border-radius: 50%; background: #ffd66b; box-shadow: 0 0 9px 2px #ffd66b;
    animation: anio-titilar 2s ease-in-out infinite; }
  @keyframes anio-titilar { 50% { opacity: .35; box-shadow: none; } }
  .anio-saludo { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    height: clamp(72px, 11vh, 130px); padding: 0 16px; text-align: center; color: #fff; text-shadow: 0 2px 8px rgba(0, 0, 0, .9);
    background: #092a35 url("assets/img/anio-nuevo-franja.svg?v=2") center bottom / auto 100% repeat-x; }
  .anio-saludo b { font-size: clamp(1.4rem, min(4.6vw, 4.6vh), 2.6rem); font-weight: 800; line-height: 1.05; color: #ffe08a; }
  .anio-saludo span { font-weight: 700; font-size: clamp(.85rem, min(3.6vw, 1.9vh), 1.1rem); }
  .anio-confeti { position: fixed; top: -14px; z-index: 80; width: 7px; height: 11px; pointer-events: none; opacity: .85;
    animation: anio-caer var(--t) linear infinite; }
  @keyframes anio-caer { to { transform: translate(40px, 105vh) rotate(540deg); } }
  @media (prefers-reduced-motion: reduce) { .anio-luces i { animation: none; } .anio-confeti { display: none; } }
  `;
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.appendChild(estilo);

  const nav = document.querySelector('.nav');
  if (nav) {
    const luces = document.createElement('div');
    luces.className = 'anio-luces';
    luces.setAttribute('aria-hidden', 'true');
    const total = Math.max(12, Math.round(window.innerWidth / 42));
    for (let i = 0; i < total; i++) {
      const foco = document.createElement('i');
      foco.style.animationDelay = (i % 4) * 0.5 + 's';
      luces.appendChild(foco);
    }
    nav.appendChild(luces);

    const saludo = document.createElement('div');
    saludo.className = 'anio-saludo';
    saludo.innerHTML = '<b>¡Feliz Año Nuevo 2027!</b><span>Desde el corazón de la Amazonía</span>';
    nav.after(saludo);
  }

  const colores = ['#ffd66b', '#ff6f61', '#44c6c0', '#8fe36b'];
  for (let i = 0; i < 16; i++) {
    const papel = document.createElement('span');
    papel.className = 'anio-confeti';
    papel.setAttribute('aria-hidden', 'true');
    papel.style.left = Math.random() * 96 + 'vw';
    papel.style.background = colores[i % colores.length];
    papel.style.setProperty('--t', 7 + Math.random() * 8 + 's');
    papel.style.animationDelay = -Math.random() * 15 + 's';
    document.body.appendChild(papel);
  }
})();
