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
});














function animarPiezasHaciaChocolate() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const grupo = document.querySelector("#grupo-choco-explosion");
  if (!grupo) return;

  document.querySelectorAll("[data-pieza-vuelo]").forEach((pieza) => {
    const fromX = Number(pieza.dataset.fromX) || 200;
    const fromY = Number(pieza.dataset.fromY) || -120;
    const fromRot = Number(pieza.dataset.fromRot) || 60;
    const toX = Number(pieza.dataset.toX) || 0;
    const toY = Number(pieza.dataset.toY) || 0;
    const toRot = Number(pieza.dataset.toRot) || 0;

    gsap.fromTo(
      pieza,
      {
        x: fromX,
        y: fromY,
        rotation: fromRot,
        scale: 0.85,
        opacity: 0.9
      },
      {
        x: toX,
        y: toY,
        rotation: toRot,
        scale: 1,
        opacity: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: grupo,
          start: "top 95%",
          end: "center 55%",
          scrub: 1.5
        }
      }
    );
  });
}

// Llámala al arrancar junto a tus otras animaciones:
$(function () {
  animarPiezasHaciaChocolate();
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

// Llámala junto a tus otras funciones al arrancar:
$(function () {
  animarBarrasDeDerechaAIzquierda();
});








