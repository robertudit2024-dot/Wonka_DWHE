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

});