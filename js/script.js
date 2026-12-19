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

function revelarEscenaBillete() {
  const cargaEl = document.getElementById("carga");
  const porcentajeEl = document.getElementById("porcentaje");
  const escenaEl = document.getElementById("escena-billete");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (!escenaEl || !btnEntrar) return;

  if (porcentajeEl) {
    porcentajeEl.classList.add("opacity-0", "blur-md", "scale-95");
    setTimeout(() => {
      porcentajeEl.classList.add("hidden");
    }, 650);
  }

  setTimeout(() => {
    escenaEl.classList.remove("hidden");
    escenaEl.classList.add("flex");

    requestAnimationFrame(() => {
      escenaEl.classList.remove("opacity-0", "blur-md", "scale-95");
      escenaEl.classList.add("opacity-100", "blur-none", "scale-100");
    });

    btnEntrar.disabled = false;
    btnEntrar.classList.remove("hidden");
    requestAnimationFrame(() => {
      btnEntrar.classList.remove("opacity-0");
      btnEntrar.classList.add("opacity-100");
    });

    if (cargaEl) {
      cargaEl.setAttribute("aria-busy", "false");
    }
  }, 550);
}

function carga() {
  const porcentajeEl = document.getElementById("porcentaje");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (!porcentajeEl || !btnEntrar) return;

  if (contador <= 100) {
    porcentajeEl.textContent = contador + "%";

    if (contador === 100) {
      revelarEscenaBillete();
      return;
    }

    contador++;
    setTimeout(carga, 35);
  }
}

function configurarMenuMovil() {
  const botonMenu = document.getElementById("boton-menu");
  const panelMenu = document.getElementById("panel-menu");
  const iconoMenu = document.getElementById("icono-menu");

  if (!botonMenu || !panelMenu) return;

  let abierto = false;

  botonMenu.addEventListener("click", () => {
    abierto = !abierto;
    botonMenu.setAttribute("aria-expanded", String(abierto));

    if (abierto) {
      panelMenu.classList.remove("invisible", "-translate-y-4", "opacity-0");
      panelMenu.classList.add("visible", "translate-y-0", "opacity-100");
      if (iconoMenu) {
        iconoMenu.classList.remove("fi-ss-menu-burger");
        iconoMenu.classList.add("fi-ss-cross-small");
      }
    } else {
      panelMenu.classList.remove("visible", "translate-y-0", "opacity-100");
      panelMenu.classList.add("invisible", "-translate-y-4", "opacity-0");
      if (iconoMenu) {
        iconoMenu.classList.remove("fi-ss-cross-small");
        iconoMenu.classList.add("fi-ss-menu-burger");
      }
    }
  });
}

// =====================================================
// RECORRIDO DE LA FÁBRICA (vía, rieles y vagón)
// =====================================================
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

function moverVagonConScroll() {
  const ruta = document.getElementById("ruta-via");
  const vagon = document.getElementById("vagon-fabrica");
  if (!ruta || !vagon) return;

  const longitudTotal = ruta.getTotalLength();
  let progresoActual = 0;
  let ticking = false;

  function calcularProgresoObjetivo() {
    const scrollActual = window.scrollY || window.pageYOffset || 0;
    const scrollMaximo = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    return Math.min(1, Math.max(0, scrollActual / scrollMaximo));
  }

  function aplicarEnRuta(progreso) {
    const distanciaEnRuta = progreso * longitudTotal;
    const p1 = ruta.getPointAtLength(Math.max(0, distanciaEnRuta - 1));
    const p2 = ruta.getPointAtLength(Math.min(longitudTotal, distanciaEnRuta + 1));

    const anguloRad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const anguloDeg = (anguloRad * 180) / Math.PI;

    vagon.setAttribute(
      "transform",
      `translate(${p1.x.toFixed(1)}, ${p1.y.toFixed(1)}) rotate(${anguloDeg.toFixed(2)})`
    );
  }

  function pasoAnimacion() {
    const objetivo = calcularProgresoObjetivo();
    progresoActual += (objetivo - progresoActual) * 0.08;

    if (Math.abs(objetivo - progresoActual) < 0.0005) {
      progresoActual = objetivo;
    }

    aplicarEnRuta(progresoActual);

    if (progresoActual !== objetivo) {
      window.requestAnimationFrame(pasoAnimacion);
    } else {
      ticking = false;
    }
  }

  function solicitarActualizacion() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(pasoAnimacion);
    }
  }

  window.addEventListener("scroll", solicitarActualizacion, { passive: true });
  window.addEventListener("resize", solicitarActualizacion, { passive: true });
  progresoActual = calcularProgresoObjetivo();
  aplicarEnRuta(progresoActual);
}

function animarSeccionesConScroll() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const secciones = [
    { id: "#seccion-historia", inicio: "top 92%", fin: "top 35%", blurInicial: 12, xInicial: -18 },
    { id: "#seccion-tienda", inicio: "top 92%", fin: "top 35%", blurInicial: 12, xInicial: 18 },
    { id: "#seccion-entradas", inicio: "top 92%", fin: "top 35%", blurInicial: 12, xInicial: -18 }
  ];

  secciones.forEach(({ id, inicio, fin, blurInicial, xInicial }) => {
    const elemento = document.querySelector(id);
    if (!elemento) return;

    gsap.fromTo(
      elemento,
      {
        opacity: 0,
        filter: `blur(${blurInicial}px)`,
        x: xInicial,
        y: 16
      },
      {
        opacity: 1,
        filter: "blur(0px)",
        x: 0,
        y: 0,
        ease: "none",
        scrollTrigger: {
          trigger: elemento,
          start: inicio,
          end: fin,
          scrub: 1.5
        }
      }
    );
  });
}

// =====================================================
// ARRANQUE
// =====================================================
document.addEventListener("DOMContentLoaded", () => {
  const cargaEl = document.getElementById("carga");
  const btnEntrar = document.getElementById("entrar-fabrica");

  // Las páginas sin pantalla de carga (Entradas, Historia, Tienda...)
  // cuentan como "ya has entrado": así la carga no vuelve a salir.
  if (!cargaEl) sessionStorage.setItem(CLAVE_CARGA, "1");

  const yaCargado = sessionStorage.getItem(CLAVE_CARGA) === "1";

  if (yaCargado) {
    ocultarCargaInmediata(cargaEl);
  } else {
    if (btnEntrar && cargaEl) {
      btnEntrar.addEventListener("click", () => {
        if (btnEntrar.disabled) return;

        sessionStorage.setItem(CLAVE_CARGA, "1");
        btnEntrar.disabled = true;
        cargaEl.style.pointerEvents = "none";

        if (typeof gsap !== "undefined") {
          gsap.to(cargaEl, {
            yPercent: -100,
            duration: 1.05,
            ease: "power3.inOut",
            onComplete: () => {
              cargaEl.style.display = "none";
              cargaEl.setAttribute("aria-hidden", "true");
              if (typeof ScrollTrigger !== "undefined") {
                ScrollTrigger.refresh();
              }
            }
          });
        } else {
          cargaEl.style.transition = "transform 1.05s cubic-bezier(0.76, 0, 0.24, 1)";
          cargaEl.style.transform = "translate3d(0, -100%, 0)";
          setTimeout(() => {
  if (btnEntrar && cargaEl) {
    btnEntrar.addEventListener("click", () => {
      if (btnEntrar.disabled) return;

      btnEntrar.disabled = true;
      cargaEl.style.pointerEvents = "none";

      if (typeof gsap !== "undefined") {
        gsap.to(cargaEl, {
          yPercent: -100,
          duration: 1.05,
          ease: "power3.inOut",
          onComplete: () => {
            cargaEl.style.display = "none";
            cargaEl.setAttribute("aria-hidden", "true");
            if (typeof ScrollTrigger !== "undefined") {
              ScrollTrigger.refresh();
            }
          }
        });
      } else {
        cargaEl.style.transition = "transform 1.05s cubic-bezier(0.76, 0, 0.24, 1)";
        cargaEl.style.transform = "translate3d(0, -100%, 0)";
        setTimeout(() => {
          cargaEl.style.display = "none";
          cargaEl.setAttribute("aria-hidden", "true");
        }, 1080);
      }
    });
  }

  carga();

  generarTraviesas();
  generarRielesParalelos();
  moverVagonConScroll();
  animarSeccionesConScroll();
});
//PAGINA DE INICIO