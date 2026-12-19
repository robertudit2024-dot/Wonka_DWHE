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
        opacity: 0,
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
