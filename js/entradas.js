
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

// Migas chocolate

gsap.registerPlugin(ScrollTrigger);

// Las migas solo se mueven si no se ha pedido reducir el movimiento
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('.miga').forEach((miga) => {
        gsap.to(miga, {
            x: Number(miga.dataset.x),
            y: Number(miga.dataset.y),
            rotation: Number(miga.dataset.giro),
            ease: 'none',
            scrollTrigger: {
                trigger: '#invitacion',
                start: 'top 80%',
                end: 'bottom top',
                scrub: 1
            }
        });
    });
});

// Migas que se pueden arrastrar, cada una por separado
gsap.registerPlugin(Draggable);

const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

gsap.utils.toArray('.miga-arrastrable').forEach((miga) => {
    const dibujo = miga.querySelector('img'); // antes ponía 'sv; // solo el dibujo de ESTA miga

    Draggable.create(miga, {
        type: 'x,y',
        bounds: '#invitacion',
        cursor: 'grab',
        activeCursor: 'grabbing',

        onPress: function () {
            if (sinMovimiento.matches) return;
            gsap.to(dibujo, { scale: 1.35, duration: 0.3, ease: 'back.out(3)', overwrite: true });
        },

        onDrag: function () {
            if (sinMovimiento.matches) return;
            gsap.to(dibujo, { rotation: gsap.utils.clamp(-45, 45, this.deltaX * 4), duration: 0.2 });
        },

        onRelease: function () {
            if (sinMovimiento.matches) return;
            gsap.to(dibujo, { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, 0.3)', overwrite: true });
        }
        
    });
});

// Entrada de los billetes
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('.billete').forEach((billete) => {
        gsap.from(billete, {
            xPercent: Number(billete.dataset.desde),
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: billete.parentElement,
                start: 'top 80%',
                toggleActions: 'play none none none',
                once: true
            }
        });
    });
});

// Recalcular posiciones cuando carguen las imágenes
window.addEventListener('load', () => ScrollTrigger.refresh());

const lenis = new Lenis({ anchors: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((tiempo) => lenis.raf(tiempo * 1000));
gsap.ticker.lagSmoothing(0);

// El sombrero gira al hacer scroll por la portada
gsap.registerPlugin(ScrollTrigger);

const sombrero = document.querySelector('#sombrero');

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const orbita = { angulo: 30 };

  gsap.to(orbita, {
    angulo: -60,
    ease: 'none',
    scrollTrigger: {
      trigger: '#portada',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    },
    onUpdate: () => {
      sombrero.cameraOrbit = `${orbita.angulo}deg 72deg auto`;
    }
  });
});
