// Búsqueda y filtros de las habitaciones disponibles en search.html.
const roomSearchForm = document.querySelector(".room-search__form");
const roomFiltersForm = document.querySelector(".filters__form");

if (roomSearchForm && roomFiltersForm) {
  const rooms = window.SHAREROOM_ROOMS || [];
  const labels = window.SHAREROOM_ROOM_LABELS || { types: {}, features: {}, rules: {} };
  const locationInput = roomSearchForm.querySelector("#ubicacion");
  const minBudgetInput = roomFiltersForm.querySelector("#presupuesto-min");
  const maxBudgetInput = roomFiltersForm.querySelector("#presupuesto-max");
  const budgetField = roomFiltersForm.querySelector(".filters__budget");
  const resultsList = document.querySelector(".results__list");
  const results = document.querySelector(".results");
  const resultCount = document.querySelector("[data-result-count]");
  const resultTitle = document.querySelector("#results-title .label-desktop");
  const mobileResultTitle = document.querySelector("#results-title .label-mobile");
  const emptyMessage = document.querySelector(".results__empty p");
  const emptyState = document.querySelector(".results__empty");
  const filtersToggle = document.querySelector(".room-search__filters-toggle");
  const filtersClose = roomFiltersForm.querySelector(".filters__close");
  const filtersPanel = roomFiltersForm.closest(".filters");
  const filtersBackdrop = document.querySelector(".filters-backdrop");
  const initialLocation = new URLSearchParams(window.location.search).get("ubicacion") || "";

  const normalize = (value) => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");

  const createRating = (room) => {
    let rating = document.createElement("p");
    rating.className = "room-card__rating";
    rating.setAttribute("aria-label", `Calificación ${room.rating} de 5, ${room.ratingCount} opiniones`);

    const stars = document.createElement("span");
    stars.className = "room-card__rating-stars";
    stars.setAttribute("aria-hidden", "true");
    stars.textContent = "★".repeat(Math.round(room.rating)) + "☆".repeat(5 - Math.round(room.rating));

    const score = document.createElement("strong");
    score.className = "room-card__rating-score";
    score.textContent = room.rating.toFixed(1);

    const count = document.createElement("span");
    count.className = "room-card__rating-count";
    count.textContent = `${room.ratingCount} opiniones`;
    rating.replaceChildren(stars, score, count);
    return rating;
  };

  const cardTemplate = document.querySelector("#room-card-template");
  const emptyStateCard = resultsList.querySelector(".results__empty");
  rooms.forEach((room) => {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.dataset.roomId = room.id;
    resultsList.insertBefore(card, emptyStateCard);
  });
  const resultCards = Array.from(document.querySelectorAll(".results__list .room-card"));
  resultCards.forEach((card) => {
    const room = rooms.find((record) => record.id === card.dataset.roomId);
    if (!room) return;

    const cardLink = card.querySelector(".room-card__link");
    const image = card.querySelector(".room-card__img");
    const typeLabel = labels.types[room.type] || room.type;
    card.dataset.price = String(room.price);
    card.dataset.type = room.type;
    card.dataset.services = room.features.join(" ");
    card.dataset.houseRules = room.rules.join(" ");
    card.dataset.search = [
      room.title, room.district, room.cardReference, room.detailLocation, room.description,
      typeLabel, ...room.features.map((item) => labels.features[item] || item),
      ...room.rules.map((item) => labels.rules[item] || item)
    ].join(" ");

    if (cardLink) cardLink.href = `detail.html?id=${encodeURIComponent(room.id)}`;
    if (image) {
      image.src = room.image.startsWith("data:image/")
        ? room.image
        : `../../img/rooms/${room.image}`;
      image.alt = room.title;
    }
    card.querySelector(".room-card__title").textContent = room.title;
    card.querySelector(".room-card__place").textContent = `${room.district} · ${room.cardReference}`;
    card.querySelector(".room-card__services").textContent = room.features
      .map((item) => labels.features[item] || item).join(" · ");
    card.querySelector(".room-card__price").replaceChildren(
      document.createTextNode(`S/ ${room.price.toLocaleString("en-US")} `)
    );
    const perMonth = document.createElement("span");
    perMonth.textContent = "/ mes";
    card.querySelector(".room-card__price").append(perMonth);
    card.querySelector(".room-card__body").append(createRating(room));
  });

  locationInput.value = initialLocation;

  const selectedValues = (name) => Array.from(
    roomFiltersForm.querySelectorAll(`input[name="${name}"]:checked`)
  ).map((input) => input.value);

  const closeFilters = () => {
    filtersPanel.classList.remove("filters--open");
    filtersBackdrop.classList.remove("filters-backdrop--visible");
    document.body.classList.remove("filters-open");
    filtersToggle.setAttribute("aria-expanded", "false");
    if (window.matchMedia("(max-width: 767px)").matches) filtersToggle.focus();
  };

  const openFilters = () => {
    filtersPanel.classList.add("filters--open");
    filtersBackdrop.classList.add("filters-backdrop--visible");
    document.body.classList.add("filters-open");
    filtersToggle.setAttribute("aria-expanded", "true");
    filtersClose.focus();
  };

  const readBudget = () => {
    const min = minBudgetInput.value === "" ? 0 : Number(minBudgetInput.value);
    const max = maxBudgetInput.value === "" ? Infinity : Number(maxBudgetInput.value);
    if (!Number.isFinite(min) || min < 0 || (max !== Infinity && (!Number.isFinite(max) || max < 0))) {
      return { valid: false, min, max };
    }
    return { valid: min <= max, min, max };
  };

  const renderResults = () => {
    const query = normalize(locationInput.value.trim());
    const budget = readBudget();
    const types = selectedValues("tipo");
    const services = selectedValues("servicios");
    const rules = selectedValues("convivencia");
    const validBudget = budget.valid;
    budgetField.classList.toggle("form-field--error", !validBudget);

    const shown = resultCards.filter((card) => {
      const matchesLocation = !query || normalize(card.dataset.search).includes(query);
      const price = Number(card.dataset.price);
      const matchesBudget = validBudget && price >= budget.min && price <= budget.max;
      const cardTypes = card.dataset.type.split(/\s+/).filter(Boolean);
      const cardServices = card.dataset.services.split(/\s+/).filter(Boolean);
      const cardRules = card.dataset.houseRules.split(/\s+/).filter(Boolean);
      const matchesTypes = !types.length || types.some((value) => cardTypes.includes(value));
      const matchesServices = !services.length || services.every((value) => cardServices.includes(value));
      const matchesRules = !rules.length || rules.every((value) => cardRules.includes(value));
      return matchesLocation && matchesBudget && matchesTypes && matchesServices && matchesRules;
    });

    resultCards.forEach((card) => { card.hidden = !shown.includes(card); });
    results.classList.toggle("results--empty", shown.length === 0);
    emptyState.hidden = shown.length > 0;
    resultCount.textContent = String(shown.length);
    resultTitle.textContent = query ? `Habitaciones para “${locationInput.value.trim()}”` : "Habitaciones disponibles";
    mobileResultTitle.textContent = query ? `${shown.length} resultados` : `${shown.length} habitaciones`;
    document.title = query ? `Habitaciones para ${locationInput.value.trim()} | ShareRoom` : "Habitaciones disponibles | ShareRoom";
    emptyMessage.textContent = query
      ? "Prueba otra ubicación o modifica el presupuesto y los filtros."
      : "Prueba modificando el presupuesto, el tipo de habitación, los servicios o la convivencia.";

    const visibleRoomIds = new Set(shown.map((card) => card.dataset.roomId));
    const visibleRooms = rooms.filter((room) => visibleRoomIds.has(room.id));
    const mapTitle = document.querySelector(".map__title");
    const mapZones = document.querySelector(".map__zones");
    const mapPrices = document.querySelector(".map__prices");

    if (mapTitle) {
      mapTitle.textContent = `Vista de mapa · ${visibleRooms.length} ubicaciones de ejemplo`;
    }
    if (mapZones) {
      mapZones.textContent = visibleRooms.length
        ? Array.from(new Set(visibleRooms.map((room) => room.district))).join(" · ")
        : "No hay ubicaciones para mostrar";
    }
    if (mapPrices) {
      mapPrices.replaceChildren(...visibleRooms.map((room) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.className = "chip";
        link.href = `detail.html?id=${encodeURIComponent(room.id)}`;
        link.textContent = `S/ ${room.price.toLocaleString("en-US")}`;
        item.append(link);
        return item;
      }));
    }
  };

  roomSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const location = locationInput.value.trim();
    if (!location) {
      locationInput.value = "";
      locationInput.setCustomValidity("Ingresa una ubicación para buscar.");
      locationInput.reportValidity();
      return;
    }
    locationInput.setCustomValidity("");
    const url = new URL(window.location.href);
    url.searchParams.set("ubicacion", location);
    window.history.pushState({}, "", url);
    renderResults();
  });

  locationInput.addEventListener("input", () => locationInput.setCustomValidity(""));
  roomFiltersForm.addEventListener("change", renderResults);
  minBudgetInput.addEventListener("input", renderResults);
  maxBudgetInput.addEventListener("input", renderResults);
  roomFiltersForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (readBudget().valid) {
      renderResults();
      closeFilters();
    }
  });
  roomFiltersForm.addEventListener("reset", () => window.setTimeout(() => {
    locationInput.value = "";
    const url = new URL(window.location.href);
    url.searchParams.delete("ubicacion");
    window.history.pushState({}, "", url);
    renderResults();
  }));
  filtersToggle.addEventListener("click", openFilters);
  filtersClose.addEventListener("click", closeFilters);
  filtersBackdrop.addEventListener("click", closeFilters);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && filtersToggle.getAttribute("aria-expanded") === "true") closeFilters();
  });
  window.addEventListener("popstate", () => {
    locationInput.value = new URLSearchParams(window.location.search).get("ubicacion") || "";
    renderResults();
  });

  renderResults();
}
