// Abrir y cerrar el menú
$(function () {
    $('#boton-menu').on('click', function () {
        const abierto = $(this).attr('aria-expanded') !== 'true';

        $('#panel-menu').toggleClass('invisible opacity-0 -translate-y-4', !abierto);

        $(this).attr('aria-expanded', abierto);
        $(this).attr('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');

        // cambiar la hamburguesa por una X
        $('#icono-menu')
            .toggleClass('fi-ss-menu-burger', !abierto)
            .toggleClass('fi-ss-cross', abierto);
    });
});



let contador = 0;

function carga() {
  const porcentajeEl = document.getElementById("porcentaje");
  const cargaEl = document.getElementById("carga");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (!porcentajeEl || !cargaEl || !btnEntrar) return;

  if (contador <= 100) {
    porcentajeEl.textContent = contador + "%";

    if (contador === 100) {
      btnEntrar.disabled = false;
      return; // Detiene el contador en 100% y espera el clic del usuario
    }

    contador++;
    setTimeout(carga, 40);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const cargaEl = document.getElementById("carga");
  const btnEntrar = document.getElementById("entrar-fabrica");

  if (btnEntrar && cargaEl) {
    btnEntrar.addEventListener("click", () => {
      if (!btnEntrar.disabled) {
        cargaEl.style.top = "-100%";
      }
    });
  }

  carga();
});