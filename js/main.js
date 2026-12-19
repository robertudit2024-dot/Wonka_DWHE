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


// FICHA DE PRODUCTO
const titulo = document.querySelector("#tienda");
const ficha = document.querySelector("#ficha-producto");

document.querySelectorAll("#productos-tienda li").forEach((li) => {
  li.classList.add("cursor-pointer");

  li.addEventListener("click", () => {
    const img = li.querySelector("img");

    document.querySelector("#ficha-nombre").textContent = li.dataset.nombre;
    document.querySelector("#ficha-descripcion").textContent = li.dataset.descripcion;
    document.querySelector("#ficha-precio").textContent = li.dataset.precio;
    document.querySelector("#ficha-imagen").src = img.src;
    document.querySelector("#ficha-imagen").alt = img.alt;

    titulo.hidden = true;
    ficha.hidden = false;
    ScrollTrigger.refresh();

    gsap.from("#ficha-producto .grid > *", {
      opacity: 0,
      y: 30,
      duration: 0.6,
      stagger: 0.15,
      ease: "power2.out",
      overwrite: "auto"
    });
  });
});

// CESTA
if (document.querySelector("#cesta")) {
  const panel = document.querySelector("#cesta");

  document.querySelector("#abrir-cesta").addEventListener("click", () => {
    panel.classList.remove("translate-x-full");
  });

  document.querySelector("#cerrar-cesta").addEventListener("click", () => {
    panel.classList.add("translate-x-full");
  });
}