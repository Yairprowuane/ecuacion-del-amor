const canvas = document.getElementById('lienzo');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('slider-a');
const badgeA = document.getElementById('valor-a-badge');
const operacionCompleta = document.getElementById('operacion-completa');
const btnResolver = document.getElementById('btn-resolver');
const btnMusica = document.getElementById('btn-musica');
const musica = document.getElementById('musica');
const carta = document.getElementById('carta');

let a = 0;
let animando = false;
let animId;
let tiempoLatido = 0;
let particulas = [];

// Configuración de volumen y bucle continuo
musica.volume = 0.6;
musica.loop = true;

class Particula {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 4.5;
    this.vy = -Math.random() * 2.5 - 1;
    this.alfa = 1;
    this.tamaño = Math.random() * 14 + 10;
    const iconos = ['💜', '💖', '✨', '💗'];
    this.simbolo = iconos[Math.floor(Math.random() * iconos.length)];
  }
  actualizar() {
    this.x += this.vx;
    this.y += this.vy;
    this.alfa -= 0.018;
  }
  dibujar() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alfa);
    ctx.font = `${this.tamaño}px Arial`;
    ctx.fillText(this.simbolo, this.x, this.y);
    ctx.restore();
  }
}

function encenderMusica() {
  if (musica.paused) {
    musica.play().then(() => {
      btnMusica.textContent = '🎵 Música: On';
    }).catch(() => {});
  }
}

function alternarMusica() {
  if (musica.paused) {
    musica.play().then(() => {
      btnMusica.textContent = '🎵 Música: On';
    }).catch(() => {});
  } else {
    musica.pause();
    btnMusica.textContent = '🎵 Música: Off';
  }
}

// Botón manual de música
btnMusica.addEventListener('click', (e) => {
  e.stopPropagation(); // Evita conflictos con el doble toque
  alternarMusica();
});

// Doble toque en cualquier parte de la pantalla EXCEPTO el cuadro del corazón
document.addEventListener('dblclick', (e) => {
  if (e.target.closest('#lienzo')) {
    return; // Si tocó el cuadro de los corazones, no hace nada y la música sigue
  }
  alternarMusica();
});

// Al tocar el cuadro del corazón: enciende la música si estaba apagada y lanza destellos, pero nunca la pausa
canvas.addEventListener('pointerdown', (e) => {
  encenderMusica();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  for (let i = 0; i < 7; i++) {
    particulas.push(new Particula(x, y));
  }
});

slider.addEventListener('input', (e) => {
  encenderMusica();
  cancelAnimationFrame(animId);
  animando = false;
  a = parseFloat(e.target.value);
  actualizarOperacion();
});

btnResolver.addEventListener('click', () => {
  encenderMusica();
  a = 0;
  animando = false;
  cancelAnimationFrame(animId);
  iniciarAnimacion();
});

function actualizarOperacion() {
  badgeA.textContent = a.toFixed(2);

  const x = 1.00;
  const termino1 = Math.pow(x, 2 / 3);
  const raiz = Math.sqrt(3.3 - x * x);
  const coefRaiz = 0.9 * raiz;
  const angulo = a * Math.PI * x;
  const seno = Math.sin(angulo);
  const resultadoY = termino1 + coefRaiz * seno;

  operacionCompleta.innerHTML = `
    f(1) = (1)<sup>2/3</sup> + 0.9&radic;(3.3 &minus; 1<sup>2</sup>) &middot; sin(${a.toFixed(2)} &middot; &pi; &middot; 1)<br>
    f(1) = ${termino1.toFixed(2)} + 0.9(${raiz.toFixed(2)}) &middot; sin(${angulo.toFixed(2)})<br>
    f(1) = ${termino1.toFixed(2)} + (${coefRaiz.toFixed(2)}) &middot; (${seno.toFixed(2)}) = ${resultadoY.toFixed(3)}
  `;

  if (a >= 22) {
    carta.style.display = 'block';
  } else {
    carta.style.display = 'none';
  }
}

function iniciarAnimacion() {
  if (animando) return;
  animando = true;
  carta.style.display = 'none';
  pasoAnimacion();
}

function pasoAnimacion() {
  if (!animando) return;
  a += 0.045;
  if (a >= 25) {
    a = 25;
    animando = false;
  }
  slider.value = a;
  actualizarOperacion();
  if (animando) {
    animId = requestAnimationFrame(pasoAnimacion);
  }
}

function bucleRender() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centroX = canvas.width / 2;
  const centroY = canvas.height / 2 + 35;

  let factorLatido = 1;
  if (a >= 22) {
    tiempoLatido += 0.07;
    factorLatido = 1 + Math.sin(tiempoLatido) * 0.03;
  }
  const escala = 84 * factorLatido;

  // Ejes sutiles sin etiquetas
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20, centroY);
  ctx.lineTo(canvas.width - 20, centroY);
  ctx.moveTo(centroX, 20);
  ctx.lineTo(centroX, canvas.height - 20);
  ctx.stroke();

  // Degradado morado y rosa combinado
  const degradado = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  degradado.addColorStop(0, '#a855f7');
  degradado.addColorStop(0.5, '#ec4899');
  degradado.addColorStop(1, '#fb7185');

  ctx.strokeStyle = degradado;
  ctx.lineWidth = 2.6;
  ctx.shadowColor = '#e879f9';
  ctx.shadowBlur = 14;
  ctx.lineJoin = 'round';
  ctx.beginPath();

  const limiteX = Math.sqrt(3.3);
  let primero = true;

  for (let x = -limiteX; x <= limiteX; x += 0.005) {
    const y = Math.pow(Math.abs(x), 2 / 3) + 
              0.9 * Math.sqrt(Math.max(0, 3.3 - x * x)) * Math.sin(a * Math.PI * x);

    const px = centroX + x * escala;
    const py = centroY - y * escala;

    if (primero) {
      ctx.moveTo(px, py);
      primero = false;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  for (let i = particulas.length - 1; i >= 0; i--) {
    particulas[i].actualizar();
    particulas[i].dibujar();
    if (particulas[i].alfa <= 0) {
      particulas.splice(i, 1);
    }
  }

  requestAnimationFrame(bucleRender);
}

actualizarOperacion();
iniciarAnimacion();
bucleRender();