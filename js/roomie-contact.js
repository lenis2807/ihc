(() => {
  const profiles = window.SHAREROOM_ROOMIES || [];
  const params = new URLSearchParams(window.location.search);
  const person = profiles.find((item) => item.id === params.get("id"));
  const form = document.querySelector("#roomie-contact-form");
  if (!form) return;
  if (!person) {
    document.querySelector(".roomie-contact__layout").innerHTML = '<p class="roomie-detail__notice">No encontramos este perfil. <a href="search.html">Volver a buscar roomies</a>.</p>';
    return;
  }

  document.title = `Contactar a ${person.name} | ShareRoom`;
  document.querySelector('[data-field="name"]').textContent = person.name;
  document.querySelector('[data-field="person-name"]').textContent = person.name;
  document.querySelector('[data-field="person-info"]').textContent = [person.study, person.institution, ...(person.locations || [])].filter(Boolean).join(" · ");
  const image = document.querySelector('[data-field="image"]');
  image.src = person.image;
  image.alt = `Foto de ${person.name}`;
  const returnParams = new URLSearchParams({ id: person.id });
  if (params.get("zona")) returnParams.set("zona", params.get("zona"));
  const profileUrl = `detail.html?${returnParams.toString()}`;
  document.querySelector('.site-nav a[href="messages.html"]')?.setAttribute("href", `messages.html?${returnParams.toString()}`);
  document.querySelector('[data-field="back"]').href = profileUrl;
  document.querySelector('[data-field="top-back"]').href = profileUrl;

  const fields = [...form.querySelectorAll("input, textarea")];
  const showError = (field, message) => {
    const output = form.querySelector(`[data-error="${field.name}"]`);
    output.textContent = message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
  };
  const validate = (field) => {
    let message = "";
    if (field.required && !field.value.trim()) message = "Este campo es obligatorio.";
    else if (field.type === "email" && field.value && !field.validity.valid) message = "Ingresa un correo electrónico válido.";
    else if (field.name === "phone" && field.value && !field.validity.valid) message = "Ingresa un teléfono válido.";
    else if (field.name === "budget" && field.value && (!field.validity.valid || Number(field.value) < 0)) message = "Ingresa un presupuesto válido.";
    showError(field, message);
    return !message;
  };
  fields.forEach((field) => field.addEventListener("input", () => {
    validate(field);
    document.querySelector("#contact-form-error").hidden = true;
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      document.querySelector("#contact-form-error").hidden = false;
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const message = form.elements.message.value.trim();
    if (window.SHAREROOM_MESSAGE_STORE) window.SHAREROOM_MESSAGE_STORE.append(person.id, message);
    returnParams.set("mensaje", "enviado");
    const destination = new URL(`detail.html?${returnParams.toString()}`, window.location.href);
    window.location.assign(destination.href);
  });
})();
