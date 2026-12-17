
// REGISTRAR SCROLLTRIGGER
gsap.registerPlugin(ScrollTrigger);

// ANIMACIÓN DE CONTADORES
gsap.utils.toArray(".numero").forEach((contador) => {

  const cifraFinal = Number(contador.dataset.valor);
  const valor = { numero: 0 };

  gsap.to(valor, {
    numero: cifraFinal,
    duration: 2,
    ease: "power1.out",

    onUpdate: () => {
      contador.textContent = Math.floor(valor.numero)
        .toLocaleString("es-ES");
    },

    scrollTrigger: {
      trigger: contador,
      start: "top 85%",
      toggleActions: "play none none reverse"
    }
  });

});
