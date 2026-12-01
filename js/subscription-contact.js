(() => {

    const form = document.querySelector(".subscription-form");
    const email = document.querySelector("#premium-email");
    const toast = document.querySelector("#subscription-toast");
    const premiumButton = document.querySelector("#premium-plans-button");

    if (!toast) return;

    let hideTimer;

    // ---------------- Mostrar mensajes ----------------

    const mostrarToast = (mensaje) => {
        toast.textContent = mensaje;
        toast.hidden = false;

        window.clearTimeout(hideTimer);

        hideTimer = window.setTimeout(() => {
            toast.hidden = true;
        }, 4000);
    };

    // ---------------- Formulario de contacto ----------------

    if (form && email) {

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            if (!form.reportValidity()) return;

            email.value = "";

            mostrarToast(
                "Gracias por escribirnos, te enviaremos la información pronto"
            );
        });

    }

    // ---------------- Planes Premium ----------------

    if (premiumButton) {

        premiumButton.addEventListener("click", () => {

            mostrarToast(
                "¡Próximamente! Estamos preparando nuestros planes Premium."
            );

        });

    }

})();
