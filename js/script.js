// Abrir y cerrar el menú
$(function () {
    $('#boton-menu').on('click', function () {
        const abierto = $(this).attr('aria-expanded') !== 'true';

        $('#panel-menu').toggleClass('invisible opacity-0 -translate-y-4', !abierto);

        $(this).attr('aria-expanded', abierto);
        $(this).attr('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');

        // cambiar la hamburguesa por una X
        $('#icono-menu')
            .toggleClass('fi-ss-menu-burger', !abierto)
            .toggleClass('fi-ss-cross', abierto);
    });
});

//PAGINA DE INICIO

let contador = 0;

function carga() {
  const porcentajeEl = document.getElementById("porcentaje");
  const cargaEl = document.getElementById("carga");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (!porcentajeEl || !cargaEl || !btnEntrar) return;

  if (contador <= 100) {
    porcentajeEl.textContent = contador + "%";

    if (contador === 100) {
      btnEntrar.disabled = false;
      return; // Detiene el contador en 100% y espera el clic del usuario
    }

    contador++;
    setTimeout(carga, 40);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cargaEl = document.getElementById("carga");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (btnEntrar && cargaEl) {
    btnEntrar.addEventListener("click", () => {
      if (!btnEntrar.disabled) {
        cargaEl.style.top = "-100%";
      }
    });
  }

  carga();
});



function generarTraviesas() {
  const ruta = document.getElementById("ruta-via");
  const grupo = document.getElementById("traviesas-grupo");
  if (!ruta || !grupo) return;

  grupo.innerHTML = "";
  const longitudTotal = ruta.getTotalLength();
  const separacion = 25;

  for (let d = 20; d <= longitudTotal; d += separacion) {
    const p1 = ruta.getPointAtLength(Math.max(0, d - 1));
    const p2 = ruta.getPointAtLength(Math.min(longitudTotal, d + 1));

    const anguloRad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const anguloDeg = (anguloRad * 180) / Math.PI;

    const traviesa = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    traviesa.setAttribute("x", -5);
    traviesa.setAttribute("y", -38);
    traviesa.setAttribute("width", 10);
    traviesa.setAttribute("height", 76);
    traviesa.setAttribute("rx", 2);
    traviesa.setAttribute("fill", "#2c160b");
    traviesa.setAttribute("stroke", "#180b05");
    traviesa.setAttribute("stroke-width", "1.5");
    traviesa.setAttribute("transform", `translate(${p1.x}, ${p1.y}) rotate(${anguloDeg})`);

    grupo.appendChild(traviesa);
  }
}

function generarRielesParalelos() {
  const ruta = document.getElementById("ruta-via");
  const grupo = document.getElementById("rieles-grupo");
  if (!ruta || !grupo) return;

  grupo.innerHTML = "";
  const longitudTotal = ruta.getTotalLength();
  const paso = 10;
  const anchoRiel = 26;

  const dIzq = [];
  const dDer = [];
  const brilloIzq = [];
  const brilloDer = [];

  for (let d = 0; d <= longitudTotal; d += paso) {
    const p = ruta.getPointAtLength(d);
    const pPrev = ruta.getPointAtLength(Math.max(0, d - 1));
    const pNext = ruta.getPointAtLength(Math.min(longitudTotal, d + 1));

    const dx = pNext.x - pPrev.x;
    const dy = pNext.y - pPrev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const x1 = (p.x + nx * anchoRiel).toFixed(1);
    const y1 = (p.y + ny * anchoRiel).toFixed(1);
    const x2 = (p.x - nx * anchoRiel).toFixed(1);
    const y2 = (p.y - ny * anchoRiel).toFixed(1);

    const cmd = d === 0 ? "M" : "L";
    dIzq.push(`${cmd} ${x1} ${y1}`);
    dDer.push(`${cmd} ${x2} ${y2}`);

    brilloIzq.push(`${cmd} ${(Number(x1) - 0.8).toFixed(1)} ${(Number(y1) - 1.2).toFixed(1)}`);
    brilloDer.push(`${cmd} ${(Number(x2) - 0.8).toFixed(1)} ${(Number(y2) - 1.2).toFixed(1)}`);
  }

  const crearPath = (datos, stroke, width, opacity = 1) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", datos.join(" "));
    el.setAttribute("fill", "none");
    el.setAttribute("stroke", stroke);
    el.setAttribute("stroke-width", width);
    el.setAttribute("stroke-linecap", "round");
    el.setAttribute("stroke-linejoin", "round");
    if (opacity < 1) el.setAttribute("stroke-opacity", opacity);
    return el;
  };

  grupo.appendChild(crearPath(dIzq, "#7d858e", 9));
  grupo.appendChild(crearPath(dDer, "#7d858e", 9));
  grupo.appendChild(crearPath(brilloIzq, "#d0d6dc", 2.5, 0.85));
  grupo.appendChild(crearPath(brilloDer, "#d0d6dc", 2.5, 0.85));
}

document.addEventListener("DOMContentLoaded", () => {
  generarTraviesas();
  generarRielesParalelos();
});


//PAGINA DE INICIO