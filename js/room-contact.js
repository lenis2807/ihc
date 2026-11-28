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
  const photos = contactRoom.photos.map((file) => `../../img/rooms/${file}`);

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
  const sendLink = document.querySelector(".contact__submit");
  if (sendLink) sendLink.href = detailHref;
  const form = document.querySelector(".contact__form");
  if (form) form.action = detailHref;
  document.title = `Contactar · ${contactRoom.title} | ShareRoom`;
}
