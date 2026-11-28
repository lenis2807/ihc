(() => {
  const form = document.querySelector(".subscription-form");
  const email = document.querySelector("#premium-email");
  const toast = document.querySelector("#subscription-toast");
  if (!form || !email || !toast) return;

  let hideTimer;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    email.value = "";
    toast.textContent = "Gracias por escribirnos, te enviaremos la información pronto";
    toast.hidden = false;
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 4000);
  });
})();
