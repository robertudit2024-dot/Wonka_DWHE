// ANIMACIÓN DE LOS PRODUCTOS DE LA TIENDA
if (document.querySelector("#productos-tienda")) {
  gsap.registerPlugin(ScrollTrigger);

  const cabecera = document.querySelector("header");
  const pista = document.querySelector("#productos-tienda ul");
  const recorrido = () => pista.scrollWidth - pista.clientWidth;

  gsap.matchMedia().add("(min-width: 768px)", () => {  gsap.timeline({
    scrollTrigger: {
      trigger: "main",
      start: () => "top " + cabecera.offsetHeight,
      end: () => "+=" + (recorrido() + 800),
      pin: true,
      scrub: 1,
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
    duration: 9,
    ease: "none"
    });
    });
    gsap.matchMedia().add("(max-width: 767px)", () => {
    gsap.to("#productos-tienda li", {
      x: () => -recorrido(),
      ease: "none",
      scrollTrigger: {
        trigger: "#productos-tienda",
        start: "center center",
        end: () => "+=" + recorrido(),
        pin: true,
        pinSpacing: true,
        scrub: 1,
        invalidateOnRefresh: true
      }
    });
        gsap.from("#productos-tienda li", {
      opacity: 0,
      y: 60,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        start: 0,
        end: 250,
        scrub: 1
      }
    });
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
    if (window.matchMedia("(max-width: 767px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });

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


  const cesta = [];
  const lista = document.querySelector("#cesta-lista");
  const vacia = document.querySelector("#cesta-vacia");
  const contador = document.querySelector("#cesta-contador");
  const pagar = document.querySelector("#pagar");

  function pintar() {
    lista.innerHTML = cesta.map((p) => `
      <li class="flex items-center gap-4">
        <img src="${p.img}" alt="" class="h-24 w-24 bg-blanco object-contain">
        <div>
          <p class="font-titulos text-xl leading-tight">${p.nombre}</p>
          <div class="mt-3 flex w-fit items-center bg-blanco text-marron">
            <button type="button" data-accion="menos" data-nombre="${p.nombre}" class="h-8 w-8">-</button>
            <span class="w-12 text-center">${p.cantidad}</span>
            <button type="button" data-accion="mas" data-nombre="${p.nombre}" class="h-8 w-8">+</button>
          </div>
        </div>
      </li>`).join("");

    const total = cesta.reduce((suma, p) => suma + p.cantidad, 0);
    contador.textContent = total;
    contador.hidden = total === 0;
    vacia.hidden = cesta.length > 0;
    pagar.hidden = cesta.length === 0;
  }

  document.querySelector("#boton-anadir").addEventListener("click", () => {
    const nombre = document.querySelector("#ficha-nombre").textContent;
    const img = document.querySelector("#ficha-imagen").src;
    const existente = cesta.find((p) => p.nombre === nombre);

    if (existente) existente.cantidad++;
    else cesta.push({ nombre, img, cantidad: 1 });

    pintar();
    gsap.fromTo(contador, { scale: 1.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  });

  lista.addEventListener("click", (e) => {
      const boton = e.target.closest("button");
      if (!boton) return;
      const producto = cesta.find((p) => p.nombre === boton.dataset.nombre);
      producto.cantidad += boton.dataset.accion === "mas" ? 1 : -1;
      if (producto.cantidad <= 0) cesta.splice(cesta.indexOf(producto), 1);
      pintar();
    });

      pagar.addEventListener("click", () => {
    alert("¡Gracias por tu compra!");
    cesta.length = 0;
    pintar();
    panel.classList.add("translate-x-full");
  });
  }
  