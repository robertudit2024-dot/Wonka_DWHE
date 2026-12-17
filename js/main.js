// ANIMACIÓN DE LOS PRODUCTOS DE LA TIENDA
if (document.querySelector("#productos-tienda")) {
  gsap.registerPlugin(ScrollTrigger);

  const cabecera = document.querySelector("header");
  const pista = document.querySelector("#productos-tienda ul");
  const recorrido = () => pista.scrollWidth - pista.clientWidth;

  gsap.timeline({
    scrollTrigger: {
      trigger: "main",
      start: () => "top " + cabecera.offsetHeight,
      end: () => "+=" + (recorrido() + 800),
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  }).from("#productos-tienda li", {
    opacity: 0,
    y: 60,
    stagger: 0.15,
    ease: "power2.out"
    }).to("#productos-tienda li", {
    x: () => -recorrido(),
    ease: "none"
    });
    }