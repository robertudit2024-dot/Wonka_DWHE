// Ocultar el menú al bajar y recuperarlo al subir, sin cerrar el desplegable móvil.
const cabecera = document.querySelector("header");
const botonMenu = document.querySelector("#boton-menu");
let scrollAnterior = window.scrollY;

window.addEventListener("scroll", () => {
    const actual = Math.max(0, window.scrollY);
    if (actual > 0 && Math.abs(actual - scrollAnterior) < 6) return;

    const menuAbierto = botonMenu.getAttribute("aria-expanded") === "true" && botonMenu.offsetWidth > 0;
    cabecera.classList.toggle("-translate-y-full", actual > scrollAnterior && !menuAbierto);
    scrollAnterior = actual;
}, { passive: true });

// Mostrar el frontal hasta que el visor presente el modelo en pantalla.
const tableta = document.querySelector(".tableta");
const modelo = document.querySelector("#modelo-tableta");
const progresoTableta = tableta.querySelector(".carga-tableta");
const giro = { angulo: 0 };

function girarTableta() {
    if (modelo.loaded) modelo.resetTurntableRotation(giro.angulo);
}

function mostrarTableta() {
    if (!modelo.loaded || !modelo.modelIsVisible) return;
    progresoTableta.hidden = true;
    tableta.classList.add("lista");
    girarTableta();
}

modelo.addEventListener("progress", (evento) => {
    progresoTableta.value = evento.detail.totalProgress;
    progresoTableta.hidden = modelo.loaded || progresoTableta.value >= 1;
});
modelo.addEventListener("load", mostrarTableta);
modelo.addEventListener("poster-dismissed", mostrarTableta);
modelo.addEventListener("model-visibility", mostrarTableta);
modelo.addEventListener("error", () => {
    progresoTableta.hidden = true;
    tableta.classList.remove("lista");
});
mostrarTableta();

// Avanzar un poco por la portada sin saltar a la siguiente sección.
document.querySelector(".entrar-historia").addEventListener("click", () => {
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({
        top: Math.round(window.innerHeight * 0.2),
        behavior: reducir ? "instant" : "smooth"
    });
});

// REGISTRAR SCROLLTRIGGER
gsap.registerPlugin(ScrollTrigger);

// RESPETAR MOVIMIENTO REDUCIDO
const medios = gsap.matchMedia();

medios.add("(prefers-reduced-motion: no-preference)", () => {

    // ANIMACIÓN DE ENTRADA DE LA PORTADA
    const entrada = gsap.timeline({
        defaults: {
            ease: "power3.out"
        }
    });

    entrada.fromTo(".titulo-portada span",
        {
            clipPath: "inset(-25% 0 125%)"
        },
        {
            clipPath: "inset(-25% 0 -25%)",
            duration: 1,
            stagger: 0.12
        }
    );

    // La tableta entra desde abajo, independientemente del giro del envoltorio.
    entrada.from(".entrada-tableta", {
        yPercent: 60,
        rotation: 17,
        opacity: 0,
        duration: 1.1
    }, 0.12);

    // ANIMACIÓN DE LA PORTADA CON EL SCROLL
    const salida = gsap.timeline({
        defaults: {
            ease: "none",
            duration: 1
        },
        scrollTrigger: {
            trigger: "#prologo",
            start: 0,
            end: "+=45%",
            scrub: true
        }
    });

    salida.to(".titulo-portada span:first-child", {
        xPercent: -80
    }, 0);

    salida.to(".titulo-portada span:last-child", {
        xPercent: 80
    }, 0);

    // El subtítulo y la flecha se desvanecen al empezar a bajar.
    salida.to(".pie-portada", {
        autoAlpha: 0,
        duration: 0.25
    }, 0);

    // Una vuelta completa en radianes mientras se separan las dos líneas.
    salida.to(giro, {
        angulo: 2 * Math.PI,
        ease: "power1.inOut",
        onUpdate: girarTableta
    }, 0);

    // Volver al frontal si se activa la preferencia de movimiento reducido.
    return () => {
        giro.angulo = 0;
        girarTableta();
    };
});

// MOVIMIENTO DE LA TABLETA EN ESCRITORIO
medios.add("(min-width: 48rem) and (prefers-reduced-motion: no-preference)", () => {
    const movimientoTableta = gsap.timeline({
        defaults: { ease: "power2.inOut", duration: 1 },
        scrollTrigger: {
            trigger: "#prologo",
            start: 0,
            end: "bottom top",
            scrub: 0.32,
            invalidateOnRefresh: true
        }
    });

    movimientoTableta
        .to(".tableta", { left: "17%", top: "31%" }, 0)
        .to(".tableta .envoltorio", { rotation: 6, scale: 0.65 }, 0);
});

// El prólogo y el cierre comparten la animación, cada uno con su propio botón.
document.querySelectorAll(".narracion").forEach(seccion => {
    medios.add("(prefers-reduced-motion: no-preference) and (min-height: 30rem)", () => iniciarNarracion(seccion));
});

function iniciarNarracion(seccion) {
    const texto = seccion.querySelector(".texto-narracion");
    const boton = seccion.querySelector(".saltar-narracion");
    const lineas = Array.from(texto.children);
    const originales = lineas.map(linea => linea.textContent);
    const palabras = [];

    // Conservar los espacios y la puntuación del párrafo original.
    lineas.forEach((linea, i) => {
        linea.replaceChildren();
        originales[i].split(/\s+/).forEach((palabra, posicion) => {
            const span = document.createElement("span");
            span.textContent = palabra;
            if (posicion) linea.append(" ");
            linea.append(span);
            palabras.push(span);
        });
    });

    const lectura = gsap.timeline({
        scrollTrigger: {
            trigger: seccion,
            // Medir el cierre después de las secciones fijadas de los capítulos.
            refreshPriority: seccion.id === "narracion-final" ? -4 : 0,
            start: "top top",
            end: () => "+=" + Math.round(palabras.length * Math.max(28, window.innerHeight * 0.05)),
            pin: true,
            scrub: true,
            onUpdate: ({ progress }) => {
                const nombre = progress >= 0.99 ? "Volver a leer" : "Leer todo";
                if (boton.textContent !== nombre) boton.textContent = nombre;
            }
        }
    });

    // Todas las palabras empiezan con la misma opacidad.
    lectura.fromTo(palabras, { opacity: 0.14 }, {
        opacity: 1,
        duration: 1.6,
        stagger: 1,
        ease: "none"
    });
    lectura.to({}, { duration: 3 }); // Dejar un margen para leer el final antes de soltar la sección.

    function saltarLectura() {
        const tramo = lectura.scrollTrigger;
        tramo.scroll(tramo.progress >= 0.99 ? tramo.start : tramo.end);
    }

    boton.hidden = false;
    boton.addEventListener("click", saltarLectura);

    return () => {
        boton.removeEventListener("click", saltarLectura);
        boton.hidden = true;
        lineas.forEach((linea, i) => { linea.textContent = originales[i]; });
    };
}

// PUERTAS: una sola timeline para acercarse y abrir las dos hojas.
medios.add("(prefers-reduced-motion: no-preference)", () => {
    const paso = document.querySelector(".paso-fabrica");
    const indice = paso.querySelector("#capitulos");
    const puerta = paso.querySelector(".puerta-doble");
    const pantalla = paso.querySelector(".puertas");

    paso.classList.add("con-puertas");
    const escalaInicial = () => Math.min(innerWidth * 0.72, innerHeight * 0.55) / puerta.offsetWidth;
    const inicioY = () => pantalla.clientHeight * 0.47 + puerta.offsetHeight * escalaInicial() / 2;

    gsap.set(indice, { autoAlpha: 0 });
    const abrir = gsap.timeline({
        scrollTrigger: {
            id: "puertas",
            trigger: paso.querySelector(".escena-fabrica"),
            start: "top top",
            end: () => "+=" + Math.round(innerHeight * 2.4),
            pin: true,
            scrub: true,
            invalidateOnRefresh: true
        }
    });

    abrir.fromTo(puerta, { y: inicioY, scale: escalaInicial }, {
        y: 0, scale: 1, duration: 1.4, ease: "power1.in"
    })
    .to(indice, { autoAlpha: 1, duration: 0.02 })
    .to(puerta.querySelector(".hoja-izquierda"), { rotationY: -95, duration: 1, ease: "power1.inOut" })
    .to(puerta.querySelector(".hoja-derecha"), { rotationY: 95, duration: 1, ease: "power1.inOut" }, "<");

    return () => paso.classList.remove("con-puertas");
});

// ========================= CAPÍTULOS =========================
function iniciarCapitulos() {
  let lenis;

  // Los anclajes de las secciones fijadas se miden desde el inicio de su espacio.
  // El índice queda visible al final de la apertura de las puertas.
  function irAlCapitulo(destino, inmediato = false) {
    const puertas = ScrollTrigger.getById("puertas");
    const inicio = destino.closest(".pin-spacer") || destino;
    const y = destino.id === "capitulos" && puertas
      ? puertas.end
      : inicio.getBoundingClientRect().top + window.scrollY;
    const enfocar = () => destino.focus({ preventScroll: true });
    if (lenis) {
      lenis.scrollTo(y, { immediate: inmediato, duration: .85, onComplete: enfocar });
    } else {
      window.scrollTo(0, y);
      enfocar();
    }
  }

  document.querySelectorAll("#capitulos a, .volver-arriba").forEach(enlace => {
    enlace.addEventListener("click", evento => {
      if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
      const destino = document.getElementById(enlace.hash.slice(1));
      if (!destino) return;
      evento.preventDefault();
      if (location.hash !== enlace.hash) history.pushState(null, "", enlace.hash);
      if (destino.id === "prologo") {
        // La portada empieza en 0, antes de que el scroll separe las dos líneas del título.
        if (lenis) lenis.scrollTo(0, { immediate: true });
        else window.scrollTo({ top: 0, behavior: "instant" });
        destino.focus({ preventScroll: true });
        return;
      }
      irAlCapitulo(destino);
    });
  });

  const movimiento = "(prefers-reduced-motion: no-preference)";

  medios.add(movimiento, () => {
    const avanzar = segundos => lenis.raf(segundos * 1000);
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.05 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(avanzar);
      gsap.ticker.lagSmoothing(0);
    }

    return () => {
      gsap.ticker.remove(avanzar);
      lenis?.destroy();
      lenis = undefined;
    };
  });

  medios.add(movimiento, () => {
    for (const foto of document.querySelectorAll(".foto")) {
      gsap.fromTo(foto, { clipPath: "inset(0 0 100%)" }, {
        clipPath: "inset(0 0 0%)", duration: 1, ease: "power3.inOut",
        scrollTrigger: { trigger: foto, start: "top 94%", toggleActions: "play none none reverse" }
      });
    }
    for (const texto of document.querySelectorAll(".destacado, .pausa, .plano-caramelo figcaption")) {
      gsap.from(texto, {
        opacity: 0, y: 38, duration: .85, ease: "power2.out",
        scrollTrigger: {
          trigger: texto, start: "top 96%", toggleActions: "play none none reverse",
          refreshPriority: texto.closest("#capitulo-06") ? -2 : 0
        }
      });
    }
  });

  // CAPÍTULO 03 · Cada billete tiene su propio giro, controles y vista de respaldo.
  const capitulo = document.querySelector("#capitulo-03");
  capitulo.querySelectorAll(".pieza-billete").forEach(pieza => {
    const billete = pieza.querySelector("model-viewer");
    const progreso = pieza.querySelector("progress");
    const girar = pieza.querySelector("button");
    const indicacion = pieza.querySelector("figcaption span");
    const descripcion = indicacion.textContent;

    function mostrarBillete() {
      progreso.hidden = true;
      billete.parentElement.classList.add("lista");
      indicacion.textContent = "Arrastra para girar el billete";
      girar.hidden = false;
    }

    billete.addEventListener("progress", evento => {
      progreso.value = evento.detail.totalProgress;
      progreso.hidden = billete.loaded || progreso.value >= 1;
    });
    billete.addEventListener("load", mostrarBillete);
    billete.addEventListener("error", () => {
      progreso.hidden = true;
      girar.hidden = true;
      billete.parentElement.classList.remove("lista");
      indicacion.textContent = descripcion;
    });
    if (billete.loaded) mostrarBillete();

    // Para saber qué cara se ve hay que contar también el giro del propio billete.
    const deFrente = () => Math.cos(billete.getCameraOrbit().theta - billete.turntableRotation) > 0;
    function actualizarCara() {
      const texto = deFrente() ? "Ver reverso" : "Ver anverso";
      if (girar.textContent !== texto) girar.textContent = texto;
    }

    let reanudarGiro = 0;
    function pausarGiro() {
      reanudarGiro = performance.now() + 2500;
    }

    billete.addEventListener("camera-change", evento => {
      if (evento.detail.source === "user-interaction") pausarGiro();
      actualizarCara();
    });

    girar.addEventListener("click", () => {
      pausarGiro();
      const destino = billete.turntableRotation + (deFrente() ? Math.PI : 0);
      billete.cameraOrbit = `${destino}rad 90deg 95%`;
      if (!window.matchMedia(movimiento).matches) billete.jumpCameraToGoal();
    });

    // Una vuelta cada 36 segundos, solo mientras el billete está visible y en reposo.
    medios.add(movimiento, () => {
      function girarEnReposo(tiempo, delta) {
        if (!billete.loaded || !billete.modelIsVisible || pieza.parentElement.inert || document.hidden) return;
        if (pieza.matches(":active")) {
          pausarGiro();
          return;
        }
        const transcurrido = performance.now() - reanudarGiro;
        if (transcurrido <= 0) return;

        const velocidad = Math.min(1, transcurrido / 600) * 2 * Math.PI / 36000;
        const angulo = billete.turntableRotation + Math.min(delta, 50) * velocidad;
        billete.resetTurntableRotation(angulo % (2 * Math.PI));
        actualizarCara();
      }

      gsap.ticker.add(girarEnReposo);
      return () => gsap.ticker.remove(girarEnReposo);
    });
  });

  // En pantallas bajas o con movimiento reducido se leen ambos pasos seguidos.
  medios.add(movimiento + " and (min-height: 680px)", () => {
    const [primero, segundo] = capitulo.querySelectorAll(".texto-billete");
    const [dinero, oro] = capitulo.querySelectorAll(".paso-billete");
    capitulo.classList.add("con-billete");
    oro.inert = true;

    const secuencia = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: {
        trigger: capitulo, start: "top top", end: "+=130%",
        pin: true, scrub: .4, anticipatePin: 1, invalidateOnRefresh: true
      },
      // El paso que queda detrás no debe interceptar el ratón ni el teclado.
      onUpdate() {
        const mostrarOro = this.progress() >= .5;
        dinero.inert = mostrarOro;
        oro.inert = !mostrarOro;
      }
    });

    secuencia
      .to(dinero.querySelector(".pieza-billete"), {
        y: () => capitulo.offsetHeight, rotation: 24, opacity: 0, duration: 1.15
      }, .25)
      .to(primero, { autoAlpha: 0, y: -70, duration: .65 }, .25)
      .from(segundo, { autoAlpha: 0, y: 70, duration: .7 }, .86)
      .from(oro.querySelector(".pieza-billete"), { opacity: 0, scale: .58, rotation: -22, duration: 1.15 }, .65)
      .to({}, { duration: .55 });

    return () => {
      capitulo.classList.remove("con-billete");
      dinero.inert = false;
      oro.inert = false;
    };
  });

  // CAPÍTULO 04 · El scroll vertical desplaza las fichas de los invitados.
  medios.add(movimiento + " and (min-height: 680px)", () => {
    const invitados = document.querySelector("#capitulo-04");
    const pista = invitados.querySelector(".pista-invitados");
    const [anterior, siguiente] = invitados.querySelectorAll("button");
    const cuenta = invitados.querySelector(".controles-invitados span");
    const invitacion = pista.querySelector(".invitacion");
    const ultimo = pista.children.length - 1;
    const numero = n => String(n).padStart(2, "0");
    let actual = -1;
    invitados.classList.add("horizontal");

    function indicar(i) {
      if (i === actual) return;
      actual = i;
      // Evitar que el teclado llegue al enlace mientras la invitación está fuera de pantalla.
      invitacion.inert = i !== ultimo;
      cuenta.textContent = numero(i + 1) + " / " + numero(ultimo + 1);
      anterior.setAttribute("aria-disabled", i === 0);
      siguiente.setAttribute("aria-disabled", i === ultimo);
    }
    indicar(0);

    const recorrido = gsap.timeline({
      scrollTrigger: {
        trigger: invitados, start: "top top", end: () => "+=" + ultimo * innerHeight,
        pin: true, scrub: .25, anticipatePin: 1,
        snap: { snapTo: 1 / ultimo, inertia: false, delay: .2, duration: .3 }
      },
      onUpdate() { indicar(Math.round(this.progress() * ultimo)); }
    });
    for (let i = 1; i <= ultimo; i++) {
      recorrido.to(pista, { xPercent: -100 * i, ease: "power1.inOut", duration: 1 });
    }

    // Los botones y los gestos cambian la posición del mismo scroll.
    function avanzar(paso) {
      const destino = actual + paso;
      if (destino < 0 || destino > ultimo) return;
      const { start, end } = recorrido.scrollTrigger;
      const y = start + (end - start) * destino / ultimo;
      if (lenis) lenis.scrollTo(y, { duration: .6 });
      else window.scrollTo(0, y);
    }

    const eventos = new AbortController();
    const opciones = { signal: eventos.signal };
    anterior.addEventListener("click", () => avanzar(-1), opciones);
    siguiente.addEventListener("click", () => avanzar(1), opciones);
    window.addEventListener("keydown", evento => {
      if (evento.altKey || evento.ctrlKey || evento.metaKey || Math.abs(invitados.getBoundingClientRect().top) > 2) return;
      if (evento.key === "ArrowRight" || evento.key === "ArrowLeft") {
        evento.preventDefault();
        avanzar(evento.key === "ArrowRight" ? 1 : -1);
      }
    }, opciones);

    // En un trackpad también se puede deslizar en horizontal.
    invitados.addEventListener("wheel", evento => {
      if (evento.ctrlKey || Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return;
      if (Math.abs(invitados.getBoundingClientRect().top) > 2) return;
      evento.preventDefault();
      evento.stopPropagation();
      const { start, end } = recorrido.scrollTrigger;
      const y = Math.max(start, Math.min(end, scrollY + evento.deltaX));
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    }, { ...opciones, passive: false });

    let inicio;
    pista.addEventListener("touchstart", evento => {
      inicio = evento.touches.length === 1 ? evento.touches[0] : null;
    }, opciones);
    pista.addEventListener("touchend", evento => {
      if (!inicio) return;
      const dx = evento.changedTouches[0].clientX - inicio.clientX;
      const dy = evento.changedTouches[0].clientY - inicio.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) avanzar(dx < 0 ? 1 : -1);
      inicio = null;
    }, opciones);

    return () => {
      eventos.abort();
      invitacion.inert = false;
      invitados.classList.remove("horizontal");
    };
  });

  // CAPÍTULO 05 · Cada tramo de scroll tacha un nombre y cambia el relato.
  medios.add(movimiento + " and (min-height: 36rem)", () => {
    const capitulo = document.querySelector("#capitulo-05");
    const lista = capitulo.querySelector(".lista-salidas");
    const nombres = [...lista.children];
    const charlie = nombres.pop();
    const escenas = [...capitulo.querySelectorAll(".escenas-salidas article")];
    const cierre = escenas.pop();
    const titulo = cierre.querySelector("h3");
    capitulo.classList.add("con-tachado");
    gsap.set([...escenas.slice(1), cierre], { opacity: 0 });

    const secuencia = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        // Medir después de los capítulos que se fijan al cambiar la altura de la ventana.
        id: "uno-a-uno", refreshPriority: -1,
        trigger: capitulo, start: "top top", end: "+=385%",
        pin: true, scrub: .25, anticipatePin: 1, invalidateOnRefresh: true
      }
    });

    nombres.forEach((nombre, i) => {
      const inicio = i + .3;
      secuencia.to(nombre, { "--tachado": 1, duration: .4 }, inicio)
        .to(nombre, { opacity: .2, duration: .3 }, inicio + .15)
        .set(escenas[i], { opacity: 0 }, inicio + .2)
        .set(escenas[i + 1], { opacity: 1 }, inicio + .2);
    });

    // El título dorado parte del lugar de Charlie en la lista y crece hasta el centro.
    const distancia = () => lista.offsetTop + charlie.offsetTop - titulo.offsetTop;
    secuencia.addLabel("final", nombres.length + .25)
      .to(escenas.at(-1), { opacity: 0, duration: .2 }, "final")
      .set(charlie, { opacity: 0 }, "final")
      .set(cierre, { opacity: 1 }, "final")
      .fromTo(titulo, {
        x: () => -titulo.offsetLeft,
        y: distancia,
        scale: () => charlie.offsetHeight / titulo.offsetHeight
      }, { x: 0, y: 0, scale: 1, duration: .8, ease: "power2.inOut" }, "final")
      .to([capitulo.querySelector(".epigrafe"), lista], {
        y: () => -distancia() - capitulo.clientHeight * .05,
        duration: .8, ease: "power2.inOut"
      }, "final")
      .fromTo(cierre.querySelector("p"), { opacity: 0 }, { opacity: 1, duration: .35 }, "final+=.5")
      .to({}, { duration: .45 });

    return () => {
      capitulo.classList.remove("con-tachado");
      gsap.set(nombres, { clearProps: "--tachado,opacity" });
    };
  });

  // CAPÍTULO 06 · El segundo plano se descubre desde abajo al leer el desenlace.
  medios.add(movimiento + " and (min-width: 48rem)", () => {
    const capitulo = document.querySelector("#capitulo-06");
    const [primero, segundo] = capitulo.querySelectorAll(".plano-caramelo");
    capitulo.classList.add("con-galeria");

    gsap.timeline({
      defaults: { duration: 1, ease: "none" },
      scrollTrigger: {
        trigger: capitulo.querySelector("article:last-of-type"),
        start: "top 57%", end: "top 5%", scrub: .35, refreshPriority: -2
      }
    })
      .fromTo(segundo, { clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0% 0 0)" }, 0)
      .from(segundo.querySelector("img"), { scale: 1.25 }, 0)
      .to(primero.querySelector("img"), { scale: 1.1 }, 0);

    return () => capitulo.classList.remove("con-galeria");
  });

  // En móvil cada imagen acompaña a su texto en vertical.
  medios.add(movimiento + " and (width < 48rem)", () => {
    for (const imagen of document.querySelectorAll(".plano-caramelo img")) {
      gsap.from(imagen, {
        scale: 1.3, ease: "none",
        scrollTrigger: {
          trigger: imagen.parentElement, start: "top bottom", end: "top 10%",
          scrub: true, refreshPriority: -2
        }
      });
    }
  });

  // Al acabar la visita, las hojas se cierran sobre la última escena.
  medios.add(movimiento, () => {
    const capitulo = document.querySelector("#capitulo-06");
    const cierre = capitulo.querySelector(".puertas");
    const puerta = cierre.querySelector(".puerta-doble");
    cierre.classList.add("cierre-activo");

    gsap.timeline({
      defaults: { duration: 1, ease: "power1.inOut" },
      scrollTrigger: {
        id: "cierre-puertas", trigger: capitulo, start: "bottom bottom", end: "+=165%",
        pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: -3
      }
    })
      .fromTo(puerta.querySelector(".hoja-izquierda"), { rotationY: -95 }, { rotationY: 0 })
      .fromTo(puerta.querySelector(".hoja-derecha"), { rotationY: 95 }, { rotationY: 0 }, "<")
      // Cuando las hojas se juntan, ocultar el capítulo antes de alejar la puerta.
      .set(cierre, { backgroundColor: "var(--color-blanco)" })
      .to(puerta, {
        scale: () => Math.min(cierre.clientWidth * .88, cierre.clientHeight * .8) / puerta.offsetWidth,
        duration: .85
      }, "+=.1");

    return () => cierre.classList.remove("cierre-activo");
  });

  // Recalcular los puntos de entrada después de cargar las fuentes.
  document.fonts.ready.then(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    lenis?.resize();
    const destino = document.getElementById(location.hash.slice(1));
    if (destino?.matches(".relato section, #capitulos")) irAlCapitulo(destino, true);
  });
}

iniciarCapitulos();
