// ANIMACIÓN DE LOS PRODUCTOS DE LA TIENDA
if (document.querySelector("#productos-tienda")) {
  gsap.registerPlugin(ScrollTrigger);

  const cabecera = document.querySelector("header");

  gsap.timeline({
    scrollTrigger: {
      trigger: "main",
      start: () => "top " + cabecera.offsetHeight,
      end: "+=600",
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
  });
}