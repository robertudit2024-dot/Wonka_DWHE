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
  const ruta = document.getElementById("ruta-centro");
  const grupo = document.getElementById("traviesas-grupo");
  if (!ruta || !grupo) return;

  grupo.innerHTML = "";
  const longitudTotal = ruta.getTotalLength();
  const separacion = 26; // distancia entre traviesas

  for (let d = 20; d <= longitudTotal - 20; d += separacion) {
    const p1 = ruta.getPointAtLength(Math.max(0, d - 1));
    const p2 = ruta.getPointAtLength(Math.min(longitudTotal, d + 1));

    const anguloRad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const anguloDeg = (anguloRad * 180) / Math.PI + 90;

    const traviesa = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    traviesa.setAttribute("x", -38);
    traviesa.setAttribute("y", -5);
    traviesa.setAttribute("width", 76);
    traviesa.setAttribute("height", 10);
    traviesa.setAttribute("rx", 2);
    traviesa.setAttribute("fill", "#2c160b");
    traviesa.setAttribute("stroke", "#180b05");
    traviesa.setAttribute("stroke-width", "1");
    traviesa.setAttribute("transform", `translate(${p1.x}, ${p1.y}) rotate(${anguloDeg})`);

    grupo.appendChild(traviesa);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  generarTraviesas();
});