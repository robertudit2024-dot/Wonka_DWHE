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

// NARRACIÓN: fijar la sección mientras se leen las palabras en orden.
medios.add("(prefers-reduced-motion: no-preference) and (min-height: 30rem)", () => {
    const seccion = document.querySelector("#narracion");
    const texto = seccion.querySelector("#texto-narracion");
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
});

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
    .to(".hoja-izquierda", { rotationY: -95, duration: 1, ease: "power1.inOut" })
    .to(".hoja-derecha", { rotationY: 95, duration: 1, ease: "power1.inOut" }, "<");

    return () => paso.classList.remove("con-puertas");
});
