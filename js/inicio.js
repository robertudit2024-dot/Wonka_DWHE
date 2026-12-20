// =====================================================
// AL RECARGAR, EMPEZAR SIEMPRE ARRIBA
// =====================================================
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

// ScrollTrigger guarda la posición del scroll por su cuenta: hay que borrársela
if (typeof ScrollTrigger !== "undefined") {
  ScrollTrigger.clearScrollMemory("manual");
}

// Al irse de la página (recarga incluida), dejarla arriba para que no se guarde otra posición
window.addEventListener("beforeunload", function () {
  window.scrollTo(0, 0);
});

window.scrollTo(0, 0);

// =====================================================
// BLOQUEO DE SCROLL DURANTE EL OVERLAY
// =====================================================
function bloquearScrollPagina(bloquear) {
  $("html, body")
    .toggleClass("overflow-hidden overscroll-none", bloquear);
  $("body").toggleClass("touch-none", bloquear);
}

// =====================================================
// PÁGINA DE INICIO (CARGA + ESCENA BILLETE + TELÓN)
// =====================================================
let contador = 0;

function revelarEscenaBillete() {
  const $carga = $("#carga");
  const $porcentaje = $("#porcentaje");
  const $escena = $("#escena-billete");
  const $billete = $("#contenedor-billete-3d");
  const $btnEntrar = $("#entrar-fabrica");

  if (!$escena.length) return;

  if ($porcentaje.length) {
    $porcentaje.addClass("opacity-0 blur-md scale-95");
    setTimeout(() => {
      $porcentaje.addClass("hidden");
    }, 650);
  }

  setTimeout(() => {
    $escena.removeClass("hidden").addClass("flex");

    window.requestAnimationFrame(() => {
      $escena
        .removeClass("opacity-0 blur-md scale-95")
        .addClass("opacity-100 blur-none scale-100");
    });

    if ($billete.length) {
      $billete.data("listo", true);
    }

    if ($btnEntrar.length) {
      $btnEntrar
        .prop("disabled", false)
        .removeClass("hidden")
        .addClass("inline-flex");

      window.requestAnimationFrame(() => {
        $btnEntrar.removeClass("opacity-0").addClass("opacity-100");
      });
    }

    if ($carga.length) {
      $carga.attr("aria-busy", "false");
    }
  }, 550);
}

function carga() {
  const $porcentaje = $("#porcentaje");

  if (!$porcentaje.length) return;

  if (contador <= 100) {
    $porcentaje.text(contador + "%");

    if (contador === 100) {
      revelarEscenaBillete();
      return;
    }

    contador++;
    setTimeout(carga, 35);
  }
}

function subirTelon() {
  const $carga = $("#carga");
  const $billete = $("#contenedor-billete-3d");
  const $btnEntrar = $("#entrar-fabrica");

  if (!$carga.length || $carga.data("subiendo")) return;

  $carga.data("subiendo", true);
  $carga.css("pointer-events", "none");

  if ($billete.length) {
    $billete.data("listo", false);
  }
  if ($btnEntrar.length) {
    $btnEntrar.prop("disabled", true);
  }

  const cargaEl = $carga.get(0);

  if (typeof gsap !== "undefined") {
    gsap.to(cargaEl, {
      yPercent: -100,
      duration: 1.05,
      ease: "power3.inOut",
      onComplete: function () {
        $carga.hide().attr("aria-hidden", "true");
        bloquearScrollPagina(false);
        if (typeof ScrollTrigger !== "undefined") {
          ScrollTrigger.refresh();
        }
      }
    });
  } else {
    $carga.css({
      transition: "transform 1.05s cubic-bezier(0.76, 0, 0.24, 1)",
      transform: "translate3d(0, -100%, 0)"
    });
    setTimeout(function () {
      $carga.hide().attr("aria-hidden", "true");
      bloquearScrollPagina(false);
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    }, 1080);
  }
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
  const svg = document.getElementById("svg-via");
  const seccion = document.getElementById("recorrido-fabrica");
  if (!ruta || !vagon || !svg || !seccion) return;

  const longitudTotal = ruta.getTotalLength();
  const COLA_RECTA = 1280;     // tramo recto final del trazado (de x=1120 a x=2400)
  const SUAVIZADO = 0.22;      // 0.05 = muy retardado · 0.3 = casi pegado al scroll

  let distanciaFinal = longitudTotal;
  let distanciaInicial = 0;
  let scrollFinal = 1;
  let progresoActual = 0;
  let ticking = false;

   function recalcularMedidas() {
    const rSvg = svg.getBoundingClientRect();
    const rSeccion = seccion.getBoundingClientRect();
    const escala = rSvg.width / 900;
    const xBordeDerecho = (window.innerWidth - rSvg.left) / escala;

    // El vagón termina cuando ya ha salido por el borde derecho de la pantalla
    // (el tramo recto final empieza en x = 1120)
    const salida = Math.min(COLA_RECTA, Math.max(0, xBordeDerecho + 80 - 1120));
    distanciaFinal = longitudTotal - COLA_RECTA + salida;

    // El vagón arranca justo antes de entrar por el borde derecho de la pantalla
    let d = 0;
    while (
      d < distanciaFinal &&
      ruta.getPointAtLength(d).x > xBordeDerecho + 60
    ) {
      d += 10;
    }
    distanciaInicial = Math.min(distanciaFinal, d);

    // Scroll al que el final de la sección llega al final de la pantalla
    scrollFinal = Math.max(
      1,
      rSeccion.top + window.scrollY + rSeccion.height - window.innerHeight
    );
  }

  function calcularProgresoObjetivo() {
    const scrollActual = window.scrollY || window.pageYOffset || 0;
    return Math.min(1, Math.max(0, scrollActual / scrollFinal));
  }

  function aplicarEnRuta(progreso) {
    const distanciaEnRuta =
      distanciaInicial + progreso * (distanciaFinal - distanciaInicial);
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
    progresoActual += (objetivo - progresoActual) * SUAVIZADO;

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

  function recalcular() {
    recalcularMedidas();
    solicitarActualizacion();
  }

  window.addEventListener("scroll", solicitarActualizacion, { passive: true });
  window.addEventListener("resize", recalcular, { passive: true });
  window.addEventListener("load", recalcular);

  recalcularMedidas();
  progresoActual = calcularProgresoObjetivo();
  aplicarEnRuta(progresoActual);
}

// =====================================================
// ARRANQUE
// =====================================================
$(function () {
  const $carga = $("#carga");
  const $billete = $("#contenedor-billete-3d");
  const $btnEntrar = $("#entrar-fabrica");

  if ($carga.length && $carga.is(":visible")) {
    bloquearScrollPagina(true);
  }

  $billete.on("click", function () {
    if (!$billete.data("listo")) return;
    subirTelon();
  });

  $billete.on("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && $billete.data("listo")) {
      e.preventDefault();
      subirTelon();
    }
  });

  if ($btnEntrar.length) {
    $btnEntrar.on("click", function () {
      if ($(this).prop("disabled")) return;
      subirTelon();
    });
  }

  carga();

  generarTraviesas();
  generarRielesParalelos();
  moverVagonConScroll();
  animarSeccionesConScroll();
  animarDecoracionConScroll();
  activarBombonesArrastrables();
});





function animarBarrasDeDerechaAIzquierda() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const seccion = document.querySelector("#recorrido-fabrica");
  if (!seccion) return;

  document.querySelectorAll("[data-barra-vuelo]").forEach((barra) => {
    const rotInicio = Number(barra.dataset.startRot) || 0;
    const rotFin = Number(barra.dataset.endRot) || 20;
    const recorrido = barra.dataset.travel || "-130vw";

    gsap.fromTo(
      barra,
      {
        x: 0,
        rotation: rotInicio
      },
      {
        x: recorrido,
        rotation: rotFin,
        ease: "none",
        scrollTrigger: {
          trigger: barra,
          start: "top 95%",
          end: "bottom 5%",
          scrub: 1.4
        }
      }
    );
  });
}




function animarSeccionesConScroll() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const secciones = [
    { id: "#seccion-historia", lado: "derecha" },
    { id: "#seccion-tienda", lado: "izquierda" },
    { id: "#seccion-entradas", lado: "derecha" },
    { id: "#seccion-ubicacion", lado: "izquierda" }
  ];

  secciones.forEach(({ id, lado }) => {
    const elemento = document.querySelector(id);
    if (!elemento) return;

    // Distancia que hay que moverlo para dejarlo fuera de la pantalla, por su lado
    function distanciaFuera() {
      const caja = elemento.getBoundingClientRect();
      const xActual = gsap.getProperty(elemento, "x");
      const izquierda = caja.left - xActual;
      const derecha = caja.right - xActual;

      return lado === "derecha"
        ? window.innerWidth - izquierda + 20
        : -(derecha + 20);
    }

    // Animación de entrada, en pausa: la mueve el scroll desde el ScrollTrigger de abajo
    const entrada = gsap.fromTo(
      elemento,
      { opacity: 0, x: distanciaFuera },
      { opacity: 1, x: 0, ease: "none", paused: true }
    );

    // Mayor avance conseguido hasta ahora: solo puede subir, nunca bajar
    let maximo = 0;

    ScrollTrigger.create({
      trigger: elemento,
      start: "top 92%",
      end: "top 40%",
      onUpdate: function (self) {
        if (self.progress > maximo) {
          maximo = self.progress;
          gsap.to(entrada, {
            progress: maximo,
            duration: 0.6,
            ease: "power2.out",
            overwrite: true
          });
        }
      },
      onRefreshInit: function () {
        entrada.invalidate();
      }
    });
  });
}

// =====================================================
// DECORACIÓN LATERAL (bombones, tabletas y migas)
// =====================================================
function animarDecoracionConScroll() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll("[data-decor]").forEach((pieza) => {
    const lado = pieza.dataset.lado;
    const rotFinal = Number(pieza.dataset.rot) || 0;
    const giro = Number(pieza.dataset.giro) || 0;

    // Distancia que hay que moverla para dejarla fuera de la pantalla, por su lado
    function distanciaFuera() {
      const caja = pieza.getBoundingClientRect();
      const xActual = gsap.getProperty(pieza, "x");
      const izquierda = caja.left - xActual;
      const derecha = caja.right - xActual;

      return lado === "derecha"
        ? window.innerWidth - izquierda + 20
        : -(derecha + 20);
    }

    // Animación de entrada, en pausa: la mueve el scroll desde el ScrollTrigger de abajo
    const entrada = gsap.fromTo(
      pieza,
      { opacity: 0, x: distanciaFuera, rotation: rotFinal + giro },
      { opacity: 1, x: 0, rotation: rotFinal, ease: "none", paused: true }
    );

    // Mayor avance conseguido: solo sube, nunca baja (se queda al subir)
    let maximo = 0;

    ScrollTrigger.create({
      trigger: pieza,
      start: "top 95%",
      end: "top 55%",
      onUpdate: function (self) {
        if (self.progress > maximo) {
          maximo = self.progress;
          gsap.to(entrada, {
            progress: maximo,
            duration: 0.6,
            ease: "power2.out",
            overwrite: true
          });
        }
      },
      onRefreshInit: function () {
        entrada.invalidate();
      }
    });
  });
}


// =====================================================
// BOMBONES ARRASTRABLES
// =====================================================


function activarBombonesArrastrables() {

  if (typeof gsap === "undefined" || typeof Draggable === "undefined") return;

  gsap.registerPlugin(Draggable);

  const sinMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  gsap.utils.toArray(".bombon-arrastrable").forEach((bombon) => {

    const dibujo = bombon.querySelector("img");

    Draggable.create(bombon, {
      type: "x,y",
      bounds: "#recorrido-fabrica",
      cursor: "grab",
      activeCursor: "grabbing",
      minimumMovement: 3,

      onPress: function () {
        if (sinMovimiento.matches) return;

        gsap.to(dibujo, {
          scale: 1.3,
          duration: 0.3,
          ease: "back.out(3)",
          overwrite: true
        });
      },

      onDrag: function () {
        if (sinMovimiento.matches) return;

        gsap.to(dibujo, {
          rotation: gsap.utils.clamp(-35, 35, this.deltaX * 4),
          duration: 0.2,
          overwrite: true
        });
      },

      onRelease: function () {
        if (sinMovimiento.matches) return;

        gsap.to(dibujo, {
          scale: 1,
          rotation: 0,
          duration: 1,
          ease: "elastic.out(1, 0.3)",
          overwrite: true
        });
      }
    });

  });
}



