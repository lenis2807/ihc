// Interacciones exclusivas de la Landing Page pública.
const formularioLanding = document.querySelector(".search-panel__form");

if (formularioLanding) {
    const campoUbicacion = formularioLanding.querySelector("#ubicacion");
    const botonesTipoBusqueda = Array.from(
        document.querySelectorAll("[data-search-type]")
    );
    const destinosBusqueda = {
        rooms: {
            path: "pages/rooms/search.html",
            parameter: "ubicacion"
        },
        roomies: {
            path: "pages/roomies/search.html",
            parameter: "zona"
        }
    };
    let tipoBusquedaSeleccionado = "rooms";

    const seleccionarTipoBusqueda = (tipo) => {
        if (!destinosBusqueda[tipo]) return;

        tipoBusquedaSeleccionado = tipo;
        botonesTipoBusqueda.forEach((boton) => {
            const seleccionado = boton.dataset.searchType === tipo;
            boton.classList.toggle("btn--primary", seleccionado);
            boton.classList.toggle("btn--outline", !seleccionado);
            boton.setAttribute("aria-pressed", String(seleccionado));
        });
    };

    botonesTipoBusqueda.forEach((boton) => {
        boton.addEventListener("click", () => {
            seleccionarTipoBusqueda(boton.dataset.searchType);
        });
    });

    campoUbicacion.addEventListener("input", () => {
        campoUbicacion.setCustomValidity("");
    });

    formularioLanding.addEventListener("submit", (event) => {
        event.preventDefault();
        const ubicacion = campoUbicacion.value.trim();

        if (!ubicacion) {
            campoUbicacion.setCustomValidity("Escribe una ubicación para buscar.");
            formularioLanding.reportValidity();
            return;
        }

        campoUbicacion.setCustomValidity("");
        const destinoBusqueda = destinosBusqueda[tipoBusquedaSeleccionado];
        const destino = new URL(destinoBusqueda.path, window.location.href);
        destino.searchParams.set(destinoBusqueda.parameter, ubicacion);
        window.location.href = destino.href;
    });
}
