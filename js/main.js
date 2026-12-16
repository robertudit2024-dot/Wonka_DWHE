document.addEventListener("DOMContentLoaded", () => {

    const botonMenu = document.getElementById("boton-menu");
    const panelMenu = document.getElementById("panel-menu");

    if (!botonMenu || !panelMenu) {
        console.error("No se encuentra el botón o el panel del menú");
        return;
    }

    botonMenu.addEventListener("click", () => {

        // Alternar visibilidad
        panelMenu.classList.toggle("hidden");

        // Actualizar estado accesible
        const abierto = !panelMenu.classList.contains("hidden");

        botonMenu.setAttribute("aria-expanded", abierto);

        console.log("Menú abierto:", abierto);

    });

});
