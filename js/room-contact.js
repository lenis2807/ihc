const contactRooms = window.SHAREROOM_ROOMS || [];
const contactRoomId = new URLSearchParams(window.location.search).get("id") || "4";
const contactRoom = contactRooms.find((record) => record.id === contactRoomId) || contactRooms.find((record) => record.id === "4");

if (contactRoom) {
  const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };
  const labels = window.SHAREROOM_ROOM_LABELS || { features: {}, rules: {} };
  const detailHref = `detail.html?id=${encodeURIComponent(contactRoom.id)}`;
  const formatPrice = (amount) => `S/ ${amount.toLocaleString("en-US")}`;
  const imagePath = (file) => file.startsWith("data:image/")
    ? file
    : `../../img/rooms/${file}`;
  const photos = contactRoom.photos.map(imagePath);

  setText(".contact__crumbs a[href^='detail.html']", contactRoom.district);
  const backLink = document.querySelector(".contact__crumbs a[href^='detail.html']");
  if (backLink) backLink.href = detailHref;
  setText(".contact__title", contactRoom.title);
  setText(".contact__place", contactRoom.detailLocation);
  setText(".contact__price", `${formatPrice(contactRoom.price)} / mes`);
  setText(".contact__description", contactRoom.description);
  setText(".contact__owner-name", `${contactRoom.owner} · propietario`);
  setText(".contact__owner-meta", `${contactRoom.ownerStatus} · ${contactRoom.title}`);
  setText(".contact__form-title", `Escribe a ${contactRoom.owner}`);
  setText(".contact__sent", `Mensaje enviado. ${contactRoom.owner} te responderá pronto.`);

  const chips = document.querySelectorAll(".contact__chips");
  const fillList = (list, entries, map) => list.replaceChildren(...entries.map((entry) => {
    const item = document.createElement("li");
    item.className = "contact__chip";
    item.textContent = map[entry] || entry;
    return item;
  }));
  if (chips[0]) fillList(chips[0], contactRoom.features, labels.features);
  if (chips[1]) fillList(chips[1], contactRoom.rules, labels.rules);

  document.querySelectorAll(".contact__photo").forEach((photo, index) => {
    if (photos[index]) {
      photo.src = photos[index];
      photo.alt = `${contactRoom.title} · foto ${index + 1}`;
      photo.style.removeProperty("display");
    } else {
      photo.style.display = "none";
    }
  });
  const form = document.querySelector(".contact__form");
  const status = document.querySelector(".contact__sent");
  if (form && status) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      try {
        const key = "shareroom_room_contact_messages";
        const messages = leerDatos(key, []);
        if (!Array.isArray(messages)) {
          throw new Error("El historial de mensajes tiene un formato inválido.");
        }
        messages.push({
          id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          roomId: contactRoom.id,
          roomTitle: contactRoom.title,
          owner: contactRoom.owner,
          name: form.elements.namedItem("nombre").value.trim(),
          email: form.elements.namedItem("correo").value.trim(),
          phone: form.elements.namedItem("telefono").value.trim(),
          subject: form.elements.namedItem("asunto").value.trim(),
          message: form.elements.namedItem("mensaje").value.trim(),
          createdAt: new Date().toISOString()
        });
        guardarDatos(key, messages);
        document.querySelector(".contact").classList.add("contact--sent");
        status.textContent = "Mensaje de prueba guardado en este navegador. No se envió al propietario.";
      } catch (error) {
        document.querySelector(".contact").classList.add("contact--sent");
        status.setAttribute("role", "alert");
        status.textContent = error.message || "No se pudo guardar el mensaje en este navegador.";
      }
    });
  }
  document.title = `Contactar · ${contactRoom.title} | ShareRoom`;
}
