// ANIMACIÓN DE LOS PRODUCTOS DE LA TIENDA
if (document.querySelector("#productos-tienda")) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from("#productos-tienda li", {
    opacity: 0,
    y: 60,
    duration: 1,
    stagger: 0.12,
    ease: "power2.out",
    scrollTrigger: {
      trigger: "#productos-tienda",
      start: "top 85%"
    }
  });
}