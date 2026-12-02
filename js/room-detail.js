const roomRecords = window.SHAREROOM_ROOMS || [];
const requestedRoomId = new URLSearchParams(window.location.search).get("id") || "4";
const room = roomRecords.find((record) => record.id === requestedRoomId) || roomRecords.find((record) => record.id === "4");

if (room) {
  const text = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  };
  const money = (amount) => `S/ ${amount.toLocaleString("en-US")}`;
  const imagePath = (file) => file.startsWith("data:image/")
    ? file
    : `../../img/rooms/${file}`;
  const labels = window.SHAREROOM_ROOM_LABELS || { types: {}, features: {}, rules: {} };
  const iconSources = Array.from(document.querySelectorAll(".detail__amenities .detail__amenity svg"));
  const icons = { wifi: iconSources[0], amoblado: iconSources[1], cocina: iconSources[2], lavanderia: iconSources[3] };

  text(".detail__title", room.title);
  text(".detail__crumbs [aria-current='page']", room.district);
  text(".detail__place", room.detailLocation);
  const priceElement = document.querySelector(".detail__price");
  if (priceElement) {
    priceElement.replaceChildren(document.createTextNode(money(room.price) + " "));
    const perMonth = document.createElement("span");
    perMonth.textContent = "/ mes";
    priceElement.append(perMonth);
  }
  text(".detail__description", room.description);
  text(".detail__owner-name", `Publicado por ${room.owner}`);
  text(".detail__owner-verified", room.ownerStatus);
  text(".detail__cost dd", money(room.price));
  text(".detail__cost:nth-child(2) dd", money(room.guarantee));

  const dateInput = document.querySelector("#fecha-ingreso");
  if (dateInput) dateInput.value = room.available;
  const ownerImage = document.querySelector(".detail__owner-img");
  if (ownerImage) {
    if (room.ownerImage) {
      ownerImage.src = room.ownerImage;
      ownerImage.alt = `Foto de ${room.owner}, propietario`;
      ownerImage.style.removeProperty("display");
    } else {
      ownerImage.style.display = "none";
    }
  }

  let typeElement = document.querySelector(".detail__type");
  if (!typeElement) {
    typeElement = document.createElement("p");
    typeElement.className = "detail__type";
    document.querySelector(".detail__headline").append(typeElement);
  }
  typeElement.textContent = `Tipo: ${labels.types[room.type] || room.type}`;
  const contactLink = document.querySelector(".detail__contact");
  if (contactLink) contactLink.href = `contact.html?id=${encodeURIComponent(room.id)}`;

  const amenities = document.querySelector(".detail__amenities");
  amenities.replaceChildren(...room.features.map((feature) => {
    const item = document.createElement("li");
    item.className = "detail__amenity";
    if (icons[feature]) item.append(icons[feature].cloneNode(true));
    item.append(document.createTextNode(labels.features[feature] || feature));
    return item;
  }));
  const tags = document.querySelector(".detail__tags");
  tags.replaceChildren(...room.rules.map((rule) => {
    const item = document.createElement("li");
    item.className = "detail__tag";
    item.textContent = labels.rules[rule] || rule;
    return item;
  }));

  const gallery = document.querySelector(".detail__gallery");
  const photos = room.photos.map(imagePath);
  const photoElements = gallery.querySelectorAll(".detail__photo");
  photoElements.forEach((photo, index) => {
    if (photos[index]) {
      photo.src = photos[index];
      photo.style.removeProperty("display");
      photo.alt = `${room.title} · foto ${index + 1}`;
    } else {
      photo.style.display = "none";
    }
  });
  text(".detail__counter", `1 / ${photos.length}`);
  gallery.classList.toggle("detail__gallery--single", photos.length === 1);

  const score = document.querySelector(".detail__score-number");
  const stars = document.querySelector(".detail__stars");
  const count = document.querySelector(".detail__score-count");
  if (room.rating) {
    if (score) score.textContent = room.rating.toFixed(1);
    if (stars) stars.setAttribute("aria-label", `${room.rating} de 5 estrellas`);
    if (stars) stars.textContent = "★".repeat(Math.round(room.rating)) + "☆".repeat(5 - Math.round(room.rating));
    if (count) count.textContent = `${room.ratingCount} opiniones`;
  } else {
    if (score) score.textContent = "—";
    if (stars) stars.textContent = "Sin calificaciones";
    if (stars) stars.removeAttribute("aria-label");
    if (count) count.textContent = "";
  }

  document.title = `${room.title} | ShareRoom`;
  document.querySelectorAll(".detail__review").forEach((link) => {
    link.href = `review.html?id=${encodeURIComponent(room.id)}`;
  });

  const visitStore = window.ShareRoomStore;
  const visitForm = document.querySelector("[data-visit-form]");
  const visitSelect = document.querySelector("#visit-slot");
  const visitSubmit = document.querySelector("[data-visit-submit]");
  const noSlotsMessage = document.querySelector("[data-no-slots]");
  const visitMessage = document.querySelector("[data-visit-message]");
  const visitToast = document.querySelector("#visit-toast");
  let visitToastTimer;
  const showVisitToast = (message) => {
    if (!visitToast) return;
    visitToast.textContent = message;
    visitToast.hidden = false;
    window.clearTimeout(visitToastTimer);
    visitToastTimer = window.setTimeout(() => {
      visitToast.hidden = true;
    }, 4000);
  };

  const favoriteButton = document.querySelector(".detail__save");
  if (favoriteButton && visitStore) {
    const updateFavoriteButton = (isSaved) => {
      favoriteButton.setAttribute("aria-pressed", String(isSaved));
      favoriteButton.querySelector(".detail__save-text--idle").hidden = isSaved;
      favoriteButton.querySelector(".detail__save-text--done").hidden = !isSaved;
    };

    try {
      updateFavoriteButton(visitStore.getFavoriteRoomIds().includes(room.id));
    } catch (error) {
      showVisitToast(error.message || "No se pudieron cargar tus favoritos.");
    }

    favoriteButton.addEventListener("click", () => {
      try {
        updateFavoriteButton(visitStore.toggleFavorite(room.id));
      } catch (error) {
        showVisitToast(error.message || "No se pudo actualizar tus favoritos.");
      }
    });
  }

  const shareButton = document.querySelector("[data-share-room]");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareData = {
        title: room.title,
        text: `Mira esta habitación en ShareRoom: ${room.title}`,
        url: window.location.href
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(shareData.url);
          showVisitToast("Enlace copiado.");
        } else {
          throw new Error("Este navegador no permite compartir el enlace.");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          showVisitToast(error.message || "No se pudo compartir el enlace.");
        }
      }
    });
  }

  const formatVisitTime = (value) => new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));

  const renderAvailableSlots = () => {
    try {
      const slots = visitStore.getAvailableSlots(room.id);
      visitSelect.replaceChildren(new Option(
        slots.length ? "Selecciona fecha y horario" : "No hay horarios disponibles",
        ""
      ));
      slots.forEach((slot) => visitSelect.add(new Option(formatVisitTime(slot), slot)));
      visitSelect.disabled = slots.length === 0;
      visitSubmit.disabled = slots.length === 0;
      noSlotsMessage.textContent = slots.length
        ? ""
        : "No hay horarios disponibles por ahora. Vuelve a revisar más adelante.";
      noSlotsMessage.hidden = slots.length > 0;
    } catch (error) {
      visitSelect.replaceChildren(new Option("Horarios no disponibles", ""));
      visitSelect.disabled = true;
      visitSubmit.disabled = true;
      noSlotsMessage.textContent = error.message || "No se pudieron cargar los horarios disponibles.";
      noSlotsMessage.hidden = false;
    }
  };

  if (visitStore && visitForm && visitSelect && visitSubmit && noSlotsMessage && visitMessage) {
    renderAvailableSlots();
    visitForm.addEventListener("submit", (event) => {
      event.preventDefault();
      try {
        visitStore.scheduleVisit(room.id, visitSelect.value);
        visitMessage.textContent = "";
        visitMessage.classList.remove("is-error");
        showVisitToast("¡Visita coordinada correctamente!");
        renderAvailableSlots();
      } catch (error) {
        visitMessage.textContent = error.message;
        visitMessage.classList.add("is-error");
        renderAvailableSlots();
      }
    });
  } else if (visitSelect && visitSubmit && noSlotsMessage) {
    visitSelect.replaceChildren(new Option("Horarios no disponibles", ""));
    visitSelect.disabled = true;
    visitSubmit.disabled = true;
    noSlotsMessage.textContent = "No se pudieron cargar los horarios disponibles.";
    noSlotsMessage.hidden = false;
  }
}
