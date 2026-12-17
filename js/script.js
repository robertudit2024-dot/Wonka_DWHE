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